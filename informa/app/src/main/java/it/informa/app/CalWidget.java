package it.informa.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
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
      v.setImageViewBitmap(R.id.w_img, Status.big(d, n[0], n[1], n[2], true));
      v.setTextViewText(R.id.w_note, n[3] > 0 ? Status.fmt(n[3]) + " passi oggi" : "");
    } else {
      v.setImageViewBitmap(R.id.w_img, Status.big(d, 0, 0, 0, true));
      v.setTextViewText(R.id.w_note, "Apri InForma e compila la scheda tecnica");
    }
    Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 12, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    return v;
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
