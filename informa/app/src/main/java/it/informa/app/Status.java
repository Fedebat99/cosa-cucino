package it.informa.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;

/* Notifica fissa con le calorie di oggi: in versione testo o con due sfere. */
public final class Status {
  static final String PREFS = "informa";
  static final String CH = "oggi";
  static final int ID = 7;
  static final int GREEN = 0xFF2FBF71;
  static final int BLUE = 0xFF3A86FF;

  private Status() { }

  static SharedPreferences prefs(Context c) {
    return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  static String today() {
    Calendar k = Calendar.getInstance();
    return String.format(Locale.US, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
  }

  static JSONObject data(Context c) {
    try { return new JSONObject(prefs(c).getString("st", "{}")); } catch (Exception e) { return new JSONObject(); }
  }

  /* dati inviati dalla pagina ogni volta che cambiano */
  static void save(Context c, String json) {
    try {
      JSONObject o = new JSONObject(json);
      prefs(c).edit().putString("st", o.toString()).apply();
    } catch (Exception e) { }
    update(c);
    CalWidget.updateAll(c);
    schedule(c);
  }

  /* ogni mezz'ora circa aggiorna le calorie consumate, anche ad app chiusa */
  static void schedule(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    if (am == null) return;
    PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, StatusReceiver.class),
        PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    am.cancel(pi);
    if (data(c).optBoolean("on", false) || Steps.enabled(c) || CalWidget.has(c)) {
      am.setInexactRepeating(AlarmManager.RTC, System.currentTimeMillis() + AlarmManager.INTERVAL_HALF_HOUR,
          AlarmManager.INTERVAL_HALF_HOUR, pi);
    }
  }

  static void update(Context c) {
    JSONObject o = data(c);
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;
    if (!o.optBoolean("on", false) || !o.optBoolean("ready", false)) { nm.cancel(ID); return; }
    show(c, o, true);
  }

  static void test(Context c) {
    JSONObject o = data(c);
    show(c, o, o.optBoolean("on", false));
  }

  /* numeri di oggi: mangiate, consumate finora, budget, passi */
  static long[] compute(Context c, JSONObject o) {
    boolean same = today().equals(o.optString("date", ""));
    double eaten = same ? o.optDouble("eaten", 0) : 0;
    double budget = o.optDouble("budget", 0);
    double base = o.optDouble("base", 0);
    double stepK = same ? o.optDouble("stepK", 0) : 0;
    double ex = same ? o.optDouble("ex", 0) : 0;
    int steps = same ? o.optInt("steps", 0) : 0;
    /* con il contapassi del telefono ricalcolo passi e movimento anche ad app chiusa */
    double bmrF = o.optDouble("bmrF", -1);
    if (bmrF > 0) {
      /* dopo "Azzera il giorno" conto solo i passi fatti da allora */
      int auto = Math.max(0, Steps.todayCount(c) - (same ? o.optInt("stepsOff", 0) : 0));
      int n = same && o.optBoolean("stepsMan", false) ? steps : Math.max(steps, auto);
      steps = n;
      base = n > 0 ? bmrF * 1.2 : bmrF * o.optDouble("pal", 1.2);
      stepK = n > 0 ? 0.5 * o.optDouble("w", 0) * o.optDouble("kmStep", 0) * Math.max(0, n - 3000) * o.optDouble("f", 1) : 0;
    }
    Calendar k = Calendar.getInstance();
    double frac = (k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)) / 1440.0;
    return new long[] {Math.round(eaten), Math.round(base * frac + stepK + ex), Math.round(budget), steps};
  }

  static void wipe(Context c) {
    prefs(c).edit().clear().commit();
    schedule(c);
    CalWidget.updateAll(c);
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm != null) nm.cancelAll();
  }

  static String fmt(long v) {
    return String.format(Locale.ITALY, "%,d", v);
  }

  static void show(Context c, JSONObject o, boolean ongoing) {
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;
    if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return;
    NotificationChannel ch = new NotificationChannel(CH, "Calorie di oggi", NotificationManager.IMPORTANCE_LOW);
    ch.setDescription("Calorie mangiate e consumate oggi, sempre nella tendina");
    ch.setShowBadge(false);
    nm.createNotificationChannel(ch);

    long[] v = compute(c, o);
    long E = v[0], B = v[1], T = v[2], L = T - E;
    long steps = v[3];

    Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    String title = fmt(E) + " kcal mangiate oggi";
    String text = (T > 0 ? (L >= 0 ? "Restano " + fmt(L) + " kcal su " + fmt(T) : "Oltre di " + fmt(-L) + " kcal su " + fmt(T)) + " · " : "") + "consumate " + fmt(B);

    Notification pub = new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_notif).setContentTitle("InForma").setContentText("Calorie di oggi").build();
    Notification.Builder b = new Notification.Builder(c, CH)
        .setSmallIcon(R.drawable.ic_notif)
        .setContentIntent(pi)
        .setOngoing(ongoing)
        .setOnlyAlertOnce(true)
        .setShowWhen(false)
        .setCategory(Notification.CATEGORY_STATUS)
        .setVisibility(Notification.VISIBILITY_PRIVATE)
        .setPublicVersion(pub)
        .setColor(GREEN)
        .setContentTitle(title)
        .setContentText(text);

    if ("testo".equals(o.optString("style", "sfere"))) {
      b.setStyle(new Notification.BigTextStyle().bigText(text + (steps > 0 ? "\n" + fmt(steps) + " passi" : "")));
      if (T > 0) b.setProgress((int) T, (int) Math.max(0, Math.min(E, T)), false);
    } else {
      boolean dark = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
      float d = Math.min(3f, c.getResources().getDisplayMetrics().density);
      RemoteViews small = new RemoteViews(c.getPackageName(), R.layout.notif_small);
      small.setImageViewBitmap(R.id.img, small(d, E, B, dark));
      RemoteViews big = new RemoteViews(c.getPackageName(), R.layout.notif_big);
      big.setImageViewBitmap(R.id.img, big(d, E, B, T, dark));
      b.setStyle(new Notification.DecoratedCustomViewStyle()).setCustomContentView(small).setCustomBigContentView(big);
    }
    try { nm.notify(ID, b.build()); } catch (Exception e) { }
  }

  /* ---------- disegno delle sfere ---------- */
  static int lighten(int col, float f) {
    int r = Color.red(col), g = Color.green(col), bl = Color.blue(col);
    return Color.rgb(r + Math.round((255 - r) * f), g + Math.round((255 - g) * f), bl + Math.round((255 - bl) * f));
  }

  static void sphere(Canvas cv, float cx, float cy, float r, int col) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setShader(new RadialGradient(cx - r * 0.3f, cy - r * 0.35f, r * 1.35f, lighten(col, 0.45f), col, Shader.TileMode.CLAMP));
    cv.drawCircle(cx, cy, r, p);
    Paint sh = new Paint(Paint.ANTI_ALIAS_FLAG);
    sh.setShader(new RadialGradient(cx + r * 0.35f, cy + r * 0.4f, r, 0x00000000, 0x33000000, Shader.TileMode.CLAMP));
    cv.drawCircle(cx, cy, r, sh);
  }

  static void text(Canvas cv, String s, float x, float y, float size, int col, boolean bold, Paint.Align al) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(col);
    p.setTextSize(size);
    p.setTextAlign(al);
    p.setTypeface(Typeface.create(Typeface.SANS_SERIF, bold ? Typeface.BOLD : Typeface.NORMAL));
    Paint.FontMetrics fm = p.getFontMetrics();
    cv.drawText(s, x, y - (fm.ascent + fm.descent) / 2f, p);
  }

  /* chiusa: due piccole sfere con il numero dentro e la scritta accanto */
  static Bitmap small(float d, long e, long b, boolean dark) {
    int W = Math.round(300 * d), H = Math.round(44 * d);
    Bitmap bm = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
    Canvas cv = new Canvas(bm);
    int lab = dark ? 0xFFE8E6E3 : 0xFF3A3836;
    float r = 20 * d, cy = H / 2f;
    sphere(cv, r + 2 * d, cy, r, GREEN);
    text(cv, fmt(e), r + 2 * d, cy, 11.5f * d, Color.WHITE, true, Paint.Align.CENTER);
    text(cv, "mangiate", 2 * r + 10 * d, cy, 13 * d, lab, true, Paint.Align.LEFT);
    float x2 = W / 2f + 6 * d;
    sphere(cv, x2 + r, cy, r, BLUE);
    text(cv, fmt(b), x2 + r, cy, 11.5f * d, Color.WHITE, true, Paint.Align.CENTER);
    text(cv, "consumate", x2 + 2 * r + 8 * d, cy, 13 * d, lab, true, Paint.Align.LEFT);
    return bm;
  }

  /* aperta: due sfere grandi, l'arco del budget intorno a quella verde e quante ne restano in mezzo */
  static Bitmap big(float d, long e, long b, long t, boolean dark) {
    int W = Math.round(300 * d), H = Math.round(150 * d);
    Bitmap bm = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
    Canvas cv = new Canvas(bm);
    int lab = dark ? 0xFFE8E6E3 : 0xFF3A3836, mute = dark ? 0xFFA8A29C : 0xFF6B6661;
    float r = 44 * d, cy = 60 * d, x1 = W * 0.22f, x2 = W * 0.78f;
    if (t > 0) {
      Paint tr = new Paint(Paint.ANTI_ALIAS_FLAG);
      tr.setStyle(Paint.Style.STROKE);
      tr.setStrokeWidth(4 * d);
      tr.setStrokeCap(Paint.Cap.ROUND);
      tr.setColor(dark ? 0x33FFFFFF : 0x1F000000);
      RectF box = new RectF(x1 - r - 6 * d, cy - r - 6 * d, x1 + r + 6 * d, cy + r + 6 * d);
      cv.drawArc(box, 0, 360, false, tr);
      tr.setColor(e > t ? 0xFFF5A524 : GREEN);
      cv.drawArc(box, -90, 360f * Math.min(1f, (float) e / t), false, tr);
    }
    sphere(cv, x1, cy, r, GREEN);
    text(cv, fmt(e), x1, cy - 5 * d, 21 * d, Color.WHITE, true, Paint.Align.CENTER);
    text(cv, "kcal", x1, cy + 15 * d, 11 * d, 0xE6FFFFFF, true, Paint.Align.CENTER);
    sphere(cv, x2, cy, r, BLUE);
    text(cv, fmt(b), x2, cy - 5 * d, 21 * d, Color.WHITE, true, Paint.Align.CENTER);
    text(cv, "kcal", x2, cy + 15 * d, 11 * d, 0xE6FFFFFF, true, Paint.Align.CENTER);
    text(cv, "Mangiate oggi", x1, cy + r + 24 * d, 12.5f * d, lab, true, Paint.Align.CENTER);
    text(cv, "Consumate finora", x2, cy + r + 24 * d, 12.5f * d, lab, true, Paint.Align.CENTER);
    if (t > 0) {
      long l = t - e;
      text(cv, l >= 0 ? "restano" : "oltre", W / 2f, cy - 12 * d, 10.5f * d, mute, false, Paint.Align.CENTER);
      text(cv, fmt(Math.abs(l)), W / 2f, cy + 5 * d, 15 * d, lab, true, Paint.Align.CENTER);
      text(cv, "su " + fmt(t), W / 2f, cy + 21 * d, 10.5f * d, mute, false, Paint.Align.CENTER);
    }
    return bm;
  }
}
