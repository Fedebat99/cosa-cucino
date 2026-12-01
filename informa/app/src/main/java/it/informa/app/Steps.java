package it.informa.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

/* Contapassi del telefono: il sensore conta i passi dall'ultima accensione;
   io leggo il numero ogni tanto e sommo la differenza ai passi del giorno. */
public final class Steps {
  static final String PERM = "android.permission.ACTIVITY_RECOGNITION";

  private Steps() { }

  static SharedPreferences p(Context c) {
    return Status.prefs(c);
  }

  static boolean enabled(Context c) {
    return p(c).getBoolean("autoSteps", false);
  }

  static boolean permitted(Context c) {
    return Build.VERSION.SDK_INT < 29 || c.checkSelfPermission(PERM) == PackageManager.PERMISSION_GRANTED;
  }

  static boolean hasSensor(Context c) {
    SensorManager sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
    return sm != null && sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
  }

  static void setEnabled(Context c, boolean on) {
    SharedPreferences.Editor e = p(c).edit().putBoolean("autoSteps", on);
    if (!on) e.remove("sLast");
    e.apply();
    Status.schedule(c);
  }

  /* passi di oggi contati dal telefono (0 se il giorno è cambiato senza letture) */
  static int todayCount(Context c) {
    if (!enabled(c)) return 0;
    return Status.today().equals(p(c).getString("sDate", "")) ? p(c).getInt("sToday", 0) : 0;
  }

  static synchronized void record(Context c, float v) {
    SharedPreferences pr = p(c);
    float last = pr.getFloat("sLast", -1f);
    String d = pr.getString("sDate", "");
    int t = pr.getInt("sToday", 0);
    String today = Status.today();
    JSONObject hist;
    try { hist = new JSONObject(pr.getString("sHist", "{}")); } catch (Exception e) { hist = new JSONObject(); }
    float delta = last < 0 ? 0 : v - last;
    if (delta < 0) delta = v;
    if (!today.equals(d)) {
      try { if (!d.isEmpty() && t > 0) hist.put(d, t); } catch (Exception e) { }
      t = 0;
    }
    t += Math.round(delta);
    /* tengo solo le ultime 3 settimane */
    List<String> keys = new ArrayList<>();
    Iterator<String> it = hist.keys();
    while (it.hasNext()) keys.add(it.next());
    Collections.sort(keys);
    while (keys.size() > 21) hist.remove(keys.remove(0));
    pr.edit().putFloat("sLast", v).putString("sDate", today).putInt("sToday", t).putString("sHist", hist.toString()).apply();
  }

  static String json(Context c) {
    JSONObject o = new JSONObject();
    try {
      o.put("on", enabled(c));
      o.put("perm", permitted(c));
      o.put("sensor", hasSensor(c));
      o.put("date", Status.today());
      o.put("today", todayCount(c));
      o.put("started", p(c).getFloat("sLast", -1f) >= 0);
      o.put("hist", new JSONObject(p(c).getString("sHist", "{}")));
    } catch (Exception e) { }
    return o.toString();
  }

  /* legge il sensore una volta e poi chiama done (al massimo dopo 4 secondi) */
  static void sample(final Context c, final Runnable done) {
    final SensorManager sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
    final Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    if (!enabled(c) || !permitted(c) || s == null) { done.run(); return; }
    final Handler h = new Handler(Looper.getMainLooper());
    final boolean[] fin = {false};
    final SensorEventListener l = new SensorEventListener() {
      @Override
      public void onSensorChanged(SensorEvent e) {
        if (fin[0]) return;
        fin[0] = true;
        sm.unregisterListener(this);
        record(c, e.values[0]);
        done.run();
      }
      @Override
      public void onAccuracyChanged(Sensor sensor, int acc) { }
    };
    try {
      sm.registerListener(l, s, SensorManager.SENSOR_DELAY_NORMAL, h);
    } catch (Exception e) {
      fin[0] = true;
      done.run();
      return;
    }
    h.postDelayed(() -> {
      if (fin[0]) return;
      fin[0] = true;
      sm.unregisterListener(l);
      done.run();
    }, 4000);
  }
}
