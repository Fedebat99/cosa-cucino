package it.informa.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

/* Widget con le due sfere: calorie mangiate e consumate oggi. */
public class CalWidget extends AppWidgetProvider {
  @Override
  public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
    RemoteViews v = views(c);
    for (int id : ids) m.updateAppWidget(id, v);
    Status.schedule(c);
  }

  @Override
  public void onEnabled(Context c) {
    Status.schedule(c);
  }

  @Override
  public void onDisabled(Context c) {
    Status.schedule(c);
  }

  static int[] ids(Context c) {
    try {
      return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, CalWidget.class));
    } catch (Exception e) {
      return new int[0];
    }
  }

  static boolean has(Context c) {
    int[] i = ids(c);
    return i != null && i.length > 0;
  }

  static RemoteViews views(Context c) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_cal);
    JSONObject o = Status.data(c);
    float d = Math.min(3f, c.getResources().getDisplayMetrics().density);
    if (o.optBoolean("ready", false)) {
      long[] n = Status.compute(c, o);
      v.setImageViewBitmap(R.id.w_img, card(d, n[0], n[1], n[2], n[3]));
      v.setViewVisibility(R.id.w_note, View.GONE);
    } else {
      v.setImageViewBitmap(R.id.w_img, card(d, 0, 0, 0, 0));
      v.setTextViewText(R.id.w_note, "Apri InForma e compila la scheda");
      v.setViewVisibility(R.id.w_note, View.VISIBLE);
    }
    Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 12, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    return v;
  }

  /* versione compatta per il widget: due sfere con numeri grandi, quante ne restano in mezzo */
  static Bitmap card(float d, long e, long b, long t, long steps) {
    int W = Math.round(240 * d), H = Math.round(96 * d);
    Bitmap bm = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
    Canvas cv = new Canvas(bm);
    int lab = 0xFFE8E6E3, mute = 0xFFA8A29C;
    float r = 33 * d, cy = 39 * d, x1 = 42 * d, x2 = W - 42 * d;
    if (t > 0) {
      Paint tr = new Paint(Paint.ANTI_ALIAS_FLAG);
      tr.setStyle(Paint.Style.STROKE);
      tr.setStrokeWidth(3.5f * d);
      tr.setStrokeCap(Paint.Cap.ROUND);
      tr.setColor(0x33FFFFFF);
      RectF box = new RectF(x1 - r - 5 * d, cy - r - 5 * d, x1 + r + 5 * d, cy + r + 5 * d);
      cv.drawArc(box, 0, 360, false, tr);
      tr.setColor(e > t ? 0xFFF5A524 : Status.GREEN);
      cv.drawArc(box, -90, 360f * Math.min(1f, (float) e / t), false, tr);
    }
    Status.sphere(cv, x1, cy, r, Status.GREEN);
    Status.text(cv, Status.fmt(e), x1, cy - 3 * d, (Status.fmt(e).length() > 4 ? 16.5f : 19) * d, Color.WHITE, true, Paint.Align.CENTER);
    Status.text(cv, "kcal", x1, cy + 13 * d, 9.5f * d, 0xE6FFFFFF, true, Paint.Align.CENTER);
    Status.sphere(cv, x2, cy, r, Status.BLUE);
    Status.text(cv, Status.fmt(b), x2, cy - 3 * d, (Status.fmt(b).length() > 4 ? 16.5f : 19) * d, Color.WHITE, true, Paint.Align.CENTER);
    Status.text(cv, "kcal", x2, cy + 13 * d, 9.5f * d, 0xE6FFFFFF, true, Paint.Align.CENTER);
    Status.text(cv, "mangiate", x1, H - 6 * d, 11.5f * d, lab, true, Paint.Align.CENTER);
    Status.text(cv, "consumate", x2, H - 6 * d, 11.5f * d, lab, true, Paint.Align.CENTER);
    float cx = W / 2f;
    if (t > 0) {
      long l = t - e;
      Status.text(cv, l >= 0 ? "restano" : "oltre", cx, cy - 17 * d, 10.5f * d, mute, true, Paint.Align.CENTER);
      Status.text(cv, Status.fmt(Math.abs(l)), cx, cy + 1 * d, 17 * d, l >= 0 ? lab : 0xFFF5A524, true, Paint.Align.CENTER);
      Status.text(cv, "su " + Status.fmt(t), cx, cy + 18 * d, 10.5f * d, mute, true, Paint.Align.CENTER);
    }
    if (steps > 0) Status.text(cv, Status.fmt(steps) + " passi", cx, H - 6 * d, 10.5f * d, mute, true, Paint.Align.CENTER);
    return bm;
  }

  static void updateAll(Context c) {
    try {
      int[] i = ids(c);
      if (i == null || i.length == 0) return;
      RemoteViews v = views(c);
      AppWidgetManager m = AppWidgetManager.getInstance(c);
      for (int id : i) m.updateAppWidget(id, v);
    } catch (Exception e) { }
  }
}
