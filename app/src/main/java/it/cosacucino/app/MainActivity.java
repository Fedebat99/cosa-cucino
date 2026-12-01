package it.cosacucino.app;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

public class MainActivity extends Activity {
  private static final String HOST = "appassets.androidplatform.net";
  private static final String START = "https://" + HOST + "/assets/index.html";
  private static final String NOTIF = "android.permission.POST_NOTIFICATIONS";
  private WebView web;
  private volatile String pendingOpen = "";
  private boolean loaded = false;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    readIntent(getIntent());
    final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.addJavascriptInterface(new Bridge(), "CCAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override
      public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
        return loader.shouldInterceptRequest(req.getUrl());
      }
      @Override
      public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (HOST.equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }
      @Override
      public void onPageFinished(WebView view, String url) {
        loaded = true;
      }
    });
    setContentView(web);
    if (state != null) web.restoreState(state); else web.loadUrl(START);
  }

  private void readIntent(Intent i) {
    if (i == null) return;
    String o = i.getStringExtra("open");
    if (o != null) pendingOpen = o;
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    readIntent(intent);
    if (loaded && !pendingOpen.isEmpty()) js("window.ccOpen&&ccOpen()");
  }

  @Override
  protected void onResume() {
    super.onResume();
    Share.live = this;
    if (loaded) js("window.ccResume&&ccResume()");
  }

  @Override
  protected void onPause() {
    super.onPause();
    if (Share.live == this) Share.live = null;
  }

  /* InForma ha mandato qualcosa (magazzino o spesa): la pagina lo applica subito */
  void pullOps() {
    if (loaded) js("window.ccOps&&ccOps()");
  }

  private void js(final String code) {
    runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
  }

  private String notifState() {
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    boolean granted = Build.VERSION.SDK_INT < 33 || checkSelfPermission(NOTIF) == PackageManager.PERMISSION_GRANTED;
    if (!granted) return getSharedPreferences(Daily.PREFS, MODE_PRIVATE).getBoolean("asked", false) && !shouldShowRequestPermissionRationale(NOTIF) ? "no" : "ask";
    return nm != null && nm.areNotificationsEnabled() ? "ok" : "no";
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    if (code == 5) js("window.ccNotif&&ccNotif('" + notifState() + "')");
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    web.saveState(out);
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }

  /* Funzioni usate dalla pagina dell'app */
  class Bridge {
    @JavascriptInterface
    public String getMenu() {
      return Daily.prefs(MainActivity.this).getString("menu", "");
    }

    @JavascriptInterface
    public void putMenu(String date, String text) {
      Daily.saveMenu(MainActivity.this, date, text);
    }

    @JavascriptInterface
    public void saveDaily(String json) {
      try {
        JSONObject o = new JSONObject(json);
        SharedPreferences.Editor e = Daily.prefs(MainActivity.this).edit();
        e.putBoolean("on", o.optBoolean("on", false));
        e.putInt("h", o.optInt("h", 12));
        e.putInt("m", o.optInt("m", 0));
        e.putString("key", o.optString("key", ""));
        e.putString("prompt", o.optString("prompt", ""));
        e.putString("models", o.optString("models", "[]"));
        e.apply();
        Daily.schedule(MainActivity.this);
      } catch (Exception ex) { }
    }

    @JavascriptInterface
    public String notif() {
      return notifState();
    }

    @JavascriptInterface
    public void askNotif() {
      runOnUiThread(() -> {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(NOTIF) != PackageManager.PERMISSION_GRANTED) {
          Daily.prefs(MainActivity.this).edit().putBoolean("asked", true).apply();
          requestPermissions(new String[] {NOTIF}, 5);
        } else {
          js("window.ccNotif&&ccNotif('" + notifState() + "')");
        }
      });
    }

    @JavascriptInterface
    public void openNotifSettings() {
      runOnUiThread(() -> {
        try {
          Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
          i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
          startActivity(i);
        } catch (Exception e) { }
      });
    }

    @JavascriptInterface
    public boolean exactOk() {
      if (Build.VERSION.SDK_INT < 31) return true;
      AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
      return am != null && am.canScheduleExactAlarms();
    }

    @JavascriptInterface
    public void openExact() {
      runOnUiThread(() -> {
        try {
          startActivity(new Intent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM", Uri.parse("package:" + getPackageName())));
        } catch (Exception e) { }
      });
    }

    @JavascriptInterface
    public boolean batteryOk() {
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      return pm == null || pm.isIgnoringBatteryOptimizations(getPackageName());
    }

    @JavascriptInterface
    public void openBattery() {
      runOnUiThread(() -> {
        try {
          startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
        } catch (Exception e) {
          try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception e2) { }
        }
      });
    }

    /* Elimina tutti i dati salvati dall'app nativa e annulla notifiche e sveglie. */
    @JavascriptInterface
    public void wipe() {
      Context c = getApplicationContext();
      Daily.prefs(c).edit().clear().commit();
      Daily.schedule(c);
      Share.wipe(c);
      NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm != null) nm.cancelAll();
    }

    @JavascriptInterface
    public void testLater() {
      Daily.scheduleTest(getApplicationContext(), 60000L);
    }

    @JavascriptInterface
    public void testNotify() {
      new Thread(() -> Daily.notifyNow(getApplicationContext(), true)).start();
    }

    /* copia di magazzino e spesa per InForma e per il widget */
    @JavascriptInterface
    public void setShare(String mag, String spesa) {
      Share.setMirror(getApplicationContext(), mag, spesa);
    }

    @JavascriptInterface
    public String takeOps() {
      return Share.takeOps(getApplicationContext());
    }

    @JavascriptInterface
    public String takeOpen() {
      String o = pendingOpen;
      pendingOpen = "";
      return o;
    }
  }
}
