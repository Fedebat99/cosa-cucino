package it.cosacucino.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.PersistableBundle;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/* Menu del giorno: orario, preparazione del menu con Gemini e notifica. */
public final class Daily {
  static final String PREFS = "cc";
  static final String CHANNEL = "menu";
  static final int JOB_ID = 77;
  static final int NOTIF_ID = 1;

  private Daily() {}

  static SharedPreferences prefs(Context c) {
    return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  static String day(Calendar cal) {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.getTime());
  }

  static String today() {
    return day(Calendar.getInstance());
  }

  /* Programma la prossima notifica e la preparazione del menu. */
  static void schedule(Context c) {
    SharedPreferences p = prefs(c);
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
    PendingIntent alarm = alarmIntent(c);
    if (am != null) am.cancel(alarm);
    if (js != null) js.cancel(JOB_ID);
    if (!p.getBoolean("on", false)) return;

    Calendar next = Calendar.getInstance();
    next.set(Calendar.HOUR_OF_DAY, p.getInt("h", 12));
    next.set(Calendar.MINUTE, p.getInt("m", 0));
    next.set(Calendar.SECOND, 0);
    next.set(Calendar.MILLISECOND, 0);
    long now = System.currentTimeMillis();
    if (next.getTimeInMillis() <= now + 30000L) next.add(Calendar.DAY_OF_MONTH, 1);
    long at = next.getTimeInMillis();

    if (am != null) {
      try {
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm);
        else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm);
      } catch (SecurityException e) {
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm);
      }
    }

    /* il menu si prepara fino a 4 ore prima, appena c'è internet */
    String target = day(next);
    if (!target.equals(menuDate(c)) && js != null) {
      long wait = Math.max(0L, at - 4L * 3600000L - now);
      PersistableBundle ex = new PersistableBundle();
      ex.putString("date", target);
      ex.putInt("notify", 0);
      JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(c, MenuJob.class))
          .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
          .setMinimumLatency(wait)
          .setPersisted(true)
          .setExtras(ex)
          .build();
      try { js.schedule(job); } catch (Exception e) { }
    }
  }

  /* All'orario: se il menu non è pronto lo prepara subito e poi avvisa. */
  static void prepareAndNotifyNow(Context c) {
    JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
    if (js == null) { notifyNow(c, false); return; }
    PersistableBundle ex = new PersistableBundle();
    ex.putString("date", today());
    ex.putInt("notify", 1);
    JobInfo job = new JobInfo.Builder(JOB_ID + 1, new ComponentName(c, MenuJob.class))
        .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
        .setOverrideDeadline(120000L)
        .setExtras(ex)
        .build();
    try { js.schedule(job); } catch (Exception e) { notifyNow(c, false); }
  }

  static PendingIntent alarmIntent(Context c) {
    Intent i = new Intent(c, DailyReceiver.class);
    return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static String menuDate(Context c) {
    try {
      return new JSONObject(prefs(c).getString("menu", "{}")).optString("date", "");
    } catch (Exception e) {
      return "";
    }
  }

  /* Nomi dei piatti in un menu salvato: [pranzo, cena] */
  static String[] names(String text) {
    String pr = "", ce = "";
    try {
      int a = text.indexOf('{'), b = text.lastIndexOf('}');
      JSONArray rs = new JSONObject(text.substring(a, b + 1)).optJSONArray("ricette");
      if (rs != null) {
        for (int i = 0; i < rs.length(); i++) {
          JSONObject r = rs.optJSONObject(i);
          if (r == null) continue;
          String m = r.optString("momento", "").toLowerCase(Locale.ITALIAN);
          String n = r.optString("nome", "");
          if (m.startsWith("cena") || (i == 1 && !m.startsWith("pranzo"))) { if (ce.isEmpty()) ce = n; }
          else if (pr.isEmpty()) pr = n;
        }
      }
    } catch (Exception e) { }
    return new String[] {pr, ce};
  }

  static void saveMenu(Context c, String date, String text) {
    SharedPreferences p = prefs(c);
    try {
      JSONObject m = new JSONObject();
      m.put("date", date);
      m.put("text", text);
      JSONArray old = new JSONArray(p.getString("hist", "[]"));
      JSONArray h = new JSONArray();
      for (String n : names(text)) if (!n.isEmpty()) h.put(n);
      for (int i = 0; i < old.length() && h.length() < 40; i++) h.put(old.optString(i));
      p.edit().putString("menu", m.toString()).putString("hist", h.toString()).apply();
    } catch (Exception e) { }
  }

  /* Chiede il menu a Gemini. Restituisce true se è andato a buon fine. */
  static boolean generate(Context c, String date) {
    SharedPreferences p = prefs(c);
    String key = p.getString("key", "");
    String base = p.getString("prompt", "");
    if (key.isEmpty() || base.isEmpty()) return false;
    if (date.equals(menuDate(c))) return true;
    String label = date;
    try {
      Date d = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(date);
      if (d != null) label = new SimpleDateFormat("EEEE d MMMM yyyy", Locale.ITALIAN).format(d);
    } catch (Exception e) { }
    StringBuilder avoid = new StringBuilder();
    try {
      JSONArray h = new JSONArray(p.getString("hist", "[]"));
      for (int i = 0; i < h.length() && i < 30; i++) { if (i > 0) avoid.append("; "); avoid.append(h.optString(i)); }
    } catch (Exception e) { }
    String prompt = base.replace("{{DATA}}", label).replace("{{EVITA}}", avoid.length() == 0 ? "nessuno" : avoid.toString());

    String[] models;
    try {
      JSONArray ms = new JSONArray(p.getString("models", "[]"));
      models = new String[Math.min(ms.length(), 5)];
      for (int i = 0; i < models.length; i++) models[i] = ms.optString(i);
    } catch (Exception e) {
      models = new String[0];
    }
    if (models.length == 0) models = new String[] {"gemini-2.5-flash-lite", "gemini-2.5-flash"};

    for (String m : models) {
      if (m == null || m.isEmpty()) continue;
      try {
        String text = ask(key, m, prompt);
        if (text != null && text.contains("ricette")) {
          saveMenu(c, date, text);
          p.edit().putString("okmodel", m).apply();
          return true;
        }
      } catch (Exception e) { }
      try { Thread.sleep(1000); } catch (InterruptedException e) { return false; }
    }
    return false;
  }

  static String ask(String key, String model, String prompt) throws Exception {
    URL url = new URL("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent");
    HttpURLConnection h = (HttpURLConnection) url.openConnection();
    try {
      h.setRequestMethod("POST");
      h.setConnectTimeout(20000);
      h.setReadTimeout(100000);
      h.setDoOutput(true);
      h.setRequestProperty("Content-Type", "application/json");
      h.setRequestProperty("x-goog-api-key", key);
      JSONObject part = new JSONObject().put("text", prompt);
      JSONObject content = new JSONObject().put("parts", new JSONArray().put(part));
      JSONObject cfg = new JSONObject().put("responseMimeType", "application/json").put("temperature", 1);
      JSONObject body = new JSONObject().put("contents", new JSONArray().put(content)).put("generationConfig", cfg);
      OutputStream os = h.getOutputStream();
      os.write(body.toString().getBytes(StandardCharsets.UTF_8));
      os.close();
      if (h.getResponseCode() != 200) return null;
      String res = read(h.getInputStream());
      JSONArray cands = new JSONObject(res).optJSONArray("candidates");
      if (cands == null || cands.length() == 0) return null;
      JSONObject cont = cands.getJSONObject(0).optJSONObject("content");
      if (cont == null) return null;
      JSONArray parts = cont.optJSONArray("parts");
      if (parts == null) return null;
      StringBuilder sb = new StringBuilder();
      for (int i = 0; i < parts.length(); i++) {
        JSONObject pp = parts.optJSONObject(i);
        if (pp != null) sb.append(pp.optString("text", ""));
      }
      return sb.toString();
    } finally {
      h.disconnect();
    }
  }

  static String read(InputStream in) throws Exception {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    byte[] buf = new byte[8192];
    int n;
    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
    in.close();
    return new String(out.toByteArray(), StandardCharsets.UTF_8);
  }

  /* Mostra la notifica con il menu di oggi. */
  static void notifyNow(Context c, boolean test) {
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;
    NotificationChannel ch = new NotificationChannel(CHANNEL, "Menu del giorno", NotificationManager.IMPORTANCE_DEFAULT);
    ch.setDescription("Un pranzo e una cena consigliati ogni giorno");
    nm.createNotificationChannel(ch);

    String title, body;
    String date = menuDate(c);
    if (date.equals(today())) {
      String text = "";
      try { text = new JSONObject(prefs(c).getString("menu", "{}")).optString("text", ""); } catch (Exception e) { }
      String[] n = names(text);
      title = "Il menu di oggi è pronto";
      body = "Pranzo: " + (n[0].isEmpty() ? "una proposta per te" : n[0]) + "\nCena: " + (n[1].isEmpty() ? "una proposta per te" : n[1]);
    } else if (test) {
      title = "Le notifiche funzionano";
      body = "Ogni giorno all'orario scelto riceverai qui il tuo pranzo e la tua cena.";
    } else {
      title = "Cosa cucino oggi?";
      body = "Tocca per creare il pranzo e la cena di oggi con quello che hai in casa.";
    }

    Intent open = new Intent(c, MainActivity.class);
    open.putExtra("open", "oggi");
    open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent pi = PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

    Notification n = new Notification.Builder(c, CHANNEL)
        .setSmallIcon(R.drawable.ic_notif)
        .setColor(0xFFF0A21A)
        .setContentTitle(title)
        .setContentText(body.replace("\n", " · "))
        .setStyle(new Notification.BigTextStyle().bigText(body))
        .setContentIntent(pi)
        .setAutoCancel(true)
        .build();
    try { nm.notify(NOTIF_ID, n); } catch (SecurityException e) { }
  }
}
