package it.cosacucino.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Locale;

/* Widget con la lista della spesa: tocca per aprirla nell'app. */
public class ShopWidget extends AppWidgetProvider {
  @Override
  public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
    RemoteViews v = views(c);
    for (int id : ids) m.updateAppWidget(id, v);
  }

  static String qty(JSONObject s) {
    Object q = s.opt("q");
    if (q == null || "".equals(String.valueOf(q))) return "";
    double d;
    try { d = Double.parseDouble(String.valueOf(q)); } catch (Exception e) { return ""; }
    if (d <= 0) return "";
    String n = d == Math.rint(d) ? String.valueOf((long) d) : String.format(Locale.ITALY, "%.1f", d);
    return "  " + n + " " + s.optString("u", "");
  }

  static RemoteViews views(Context c) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_shop);
    int n = 0;
    StringBuilder sb = new StringBuilder();
    try {
      JSONArray sp = new JSONArray(Share.p(c).getString("spesa", "[]"));
      for (int i = 0; i < sp.length(); i++) {
        JSONObject s = sp.getJSONObject(i);
        if (s.optBoolean("ok")) continue;
        n++;
        if (n <= 14) {
          if (sb.length() > 0) sb.append('\n');
          sb.append("•  ").append(s.optString("n")).append(qty(s));
        }
      }
    } catch (Exception e) { }
    if (n > 14) sb.append("\n+ altri ").append(n - 14);
    v.setTextViewText(R.id.w_count, n == 0 ? "niente da comprare" : n == 1 ? "1 prodotto" : n + " prodotti");
    v.setTextViewText(R.id.w_list, n == 0 ? "La lista è vuota. Tocca per aggiungere qualcosa." : sb.toString());
    Intent open = new Intent(c, MainActivity.class).putExtra("open", "spesa")
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent pi = PendingIntent.getActivity(c, 11, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    v.setOnClickPendingIntent(R.id.w_root, pi);
    return v;
  }

  static void updateAll(Context c) {
    try {
      AppWidgetManager m = AppWidgetManager.getInstance(c);
      int[] ids = m.getAppWidgetIds(new ComponentName(c, ShopWidget.class));
      if (ids == null || ids.length == 0) return;
      RemoteViews v = views(c);
      for (int id : ids) m.updateAppWidget(id, v);
    } catch (Exception e) { }
  }
}
