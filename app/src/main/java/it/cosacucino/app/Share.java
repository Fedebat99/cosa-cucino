package it.cosacucino.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.Process;

import org.json.JSONArray;
import org.json.JSONObject;

/* Collegamento con InForma: legge magazzino e spesa, riceve "scala dal magazzino" e "aggiungi alla spesa".
   Risponde solo alle app firmate con la stessa chiave (cioè le nostre). */
public class Share extends ContentProvider {
  static final String PREFS = "share";
  static volatile MainActivity live;

  static SharedPreferences p(Context c) {
    return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  @Override
  public boolean onCreate() { return true; }

  private boolean trusted() {
    Context c = getContext();
    if (c == null) return false;
    int uid = Binder.getCallingUid();
    if (uid == Process.myUid()) return true;
    return c.getPackageManager().checkSignatures(uid, Process.myUid()) == PackageManager.SIGNATURE_MATCH;
  }

  @Override
  public Bundle call(String method, String arg, Bundle extras) {
    Bundle b = new Bundle();
    Context c = getContext();
    if (c == null || !trusted()) { b.putBoolean("ok", false); b.putString("why", "denied"); return b; }
    if ("get".equals(method)) {
      b.putBoolean("ok", true);
      b.putBoolean("synced", p(c).contains("mag"));
      b.putString("mag", p(c).getString("mag", "[]"));
      b.putString("spesa", p(c).getString("spesa", "[]"));
      return b;
    }
    if ("ops".equals(method)) {
      b.putBoolean("ok", enqueue(c, arg));
      return b;
    }
    b.putBoolean("ok", false);
    return b;
  }

  static synchronized boolean enqueue(Context c, String arg) {
    try {
      JSONArray in = new JSONArray(arg);
      JSONArray q = new JSONArray(p(c).getString("ops", "[]"));
      JSONArray mag = new JSONArray(p(c).getString("mag", "[]"));
      JSONArray sp = new JSONArray(p(c).getString("spesa", "[]"));
      for (int i = 0; i < in.length(); i++) {
        JSONObject o = in.getJSONObject(i);
        q.put(o);
        sp = apply(o, mag, sp);
      }
      p(c).edit().putString("ops", q.toString()).putString("mag", mag.toString()).putString("spesa", sp.toString()).apply();
      ShopWidget.updateAll(c);
      MainActivity a = live;
      if (a != null) a.pullOps();
      return true;
    } catch (Exception e) {
      return false;
    }
  }

  /* applica un'operazione alla copia di magazzino e spesa (la pagina la riapplica con le sue regole) */
  static JSONArray apply(JSONObject o, JSONArray mag, JSONArray sp) throws Exception {
    String t = o.optString("t");
    if ("use".equals(t)) {
      String id = o.optString("id");
      double q = o.optDouble("q", 0);
      for (int i = 0; i < mag.length(); i++) {
        JSONObject m = mag.getJSONObject(i);
        if (id.equals(m.optString("id"))) {
          double r = Math.round((m.optDouble("q", 0) - q) * 100) / 100.0;
          if (r <= 0) mag.remove(i); else m.put("q", r);
          break;
        }
      }
      return sp;
    }
    if ("shop".equals(t)) {
      String n = o.optString("n").trim().toLowerCase();
      if (n.isEmpty()) return sp;
      for (int i = 0; i < sp.length(); i++) {
        JSONObject s = sp.getJSONObject(i);
        if (!s.optBoolean("ok") && n.equals(s.optString("n").trim().toLowerCase())) return sp;
      }
      JSONObject s = new JSONObject();
      s.put("n", n);
      s.put("q", o.opt("q") == null ? "" : o.opt("q"));
      s.put("u", o.optString("u", "pz"));
      s.put("ok", false);
      JSONArray out = new JSONArray();
      out.put(s);
      for (int i = 0; i < sp.length(); i++) out.put(sp.get(i));
      return out;
    }
    return sp;
  }

  /* la pagina manda magazzino e spesa aggiornati; le operazioni non ancora lette restano applicate */
  static synchronized void setMirror(Context c, String mag, String spesa) {
    try {
      JSONArray m = new JSONArray(mag), s = new JSONArray(spesa);
      JSONArray q = new JSONArray(p(c).getString("ops", "[]"));
      for (int i = 0; i < q.length(); i++) s = apply(q.getJSONObject(i), m, s);
      p(c).edit().putString("mag", m.toString()).putString("spesa", s.toString()).apply();
    } catch (Exception e) { }
    ShopWidget.updateAll(c);
  }

  static synchronized String takeOps(Context c) {
    String o = p(c).getString("ops", "[]");
    p(c).edit().remove("ops").apply();
    return o;
  }

  static void wipe(Context c) {
    p(c).edit().clear().commit();
    ShopWidget.updateAll(c);
  }

  @Override
  public Cursor query(Uri uri, String[] proj, String sel, String[] args, String sort) { return null; }
  @Override
  public String getType(Uri uri) { return null; }
  @Override
  public Uri insert(Uri uri, ContentValues v) { return null; }
  @Override
  public int delete(Uri uri, String sel, String[] args) { return 0; }
  @Override
  public int update(Uri uri, ContentValues v, String sel, String[] args) { return 0; }
}
