package it.informa.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.app.NotificationManager;
import android.content.Context;
import android.content.ContentProviderClient;
import org.json.JSONArray;
import org.json.JSONObject;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import androidx.core.content.FileProvider;
import java.io.File;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;

/* InForma: l'interfaccia è una pagina web dentro l'app (cartella assets). */
public class MainActivity extends Activity {
  private static final String HOST = "appassets.androidplatform.net";
  private static final String START = "https://" + HOST + "/assets/index.html";
  private WebView web;
  private boolean loaded = false;
  private static final int PICK = 7;
  private ValueCallback<Uri[]> fileCb;
  private File camFile;
  private Uri camUri;
  private static final String NOTIF = "android.permission.POST_NOTIFICATIONS";

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(true);
    web.addJavascriptInterface(new Bridge(), "IFAndroid");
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
    /* scelta di foto o PDF (scheda del nutrizionista): galleria, file o fotocamera */
    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType("*/*");
        pick.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "application/pdf"});
        pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        Intent chooser = Intent.createChooser(pick, "Scheda del nutrizionista");
        camUri = null;
        try {
          File dir = new File(getCacheDir(), "cam");
          dir.mkdirs();
          camFile = new File(dir, "scheda-" + System.currentTimeMillis() + ".jpg");
          camUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", camFile);
          Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
          cam.putExtra(MediaStore.EXTRA_OUTPUT, camUri);
          cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
          chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
        } catch (Exception e) { camUri = null; }
        try {
          startActivityForResult(chooser, PICK);
        } catch (Exception e) {
          fileCb = null;
          return false;
        }
        return true;
      }
    });
    setContentView(web);
    if (state != null) web.restoreState(state); else web.loadUrl(START);
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (loaded && web != null) web.evaluateJavascript("window.ccResume&&ccResume()", null);
    readSteps();
  }

  /* legge il contapassi e passa i passi alla pagina */
  private void readSteps() {
    if (!Steps.enabled(this)) return;
    final Context c = getApplicationContext();
    Steps.sample(c, () -> js("window.ifSteps&&ifSteps(" + JSONObject.quote(Steps.json(c)) + ")"));
  }

  private String stepsState() {
    if (!Steps.hasSensor(this)) return "nosensor";
    if (Steps.permitted(this)) return "ok";
    return Status.prefs(this).getBoolean("askedSteps", false) && !shouldShowRequestPermissionRationale(Steps.PERM) ? "no" : "ask";
  }

  /* collegamento con Cosa cucino (stessa firma): legge magazzino e spesa, manda le modifiche */
  private static final String CC = "it.cosacucino.app.share";

  private Bundle ccCall(String method, String arg) {
    ContentProviderClient cl = null;
    try {
      cl = getContentResolver().acquireUnstableContentProviderClient(CC);
      if (cl == null) return null;
      return cl.call(method, arg, null);
    } catch (Exception e) {
      Bundle b = new Bundle();
      b.putBoolean("ok", false);
      b.putString("why", "error");
      return b;
    } finally {
      if (cl != null) cl.close();
    }
  }

  private void js(final String code) {
    runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
  }

  private String notifState() {
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    boolean granted = Build.VERSION.SDK_INT < 33 || checkSelfPermission(NOTIF) == PackageManager.PERMISSION_GRANTED;
    if (!granted) return Status.prefs(this).getBoolean("asked", false) && !shouldShowRequestPermissionRationale(NOTIF) ? "no" : "ask";
    return nm != null && nm.areNotificationsEnabled() ? "ok" : "no";
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    if (code == 5) js("window.ifNotif&&ifNotif('" + notifState() + "')");
    if (code == 6) {
      String st = stepsState();
      if ("ok".equals(st)) { Steps.setEnabled(this, true); readSteps(); }
      js("window.ifStepsPerm&&ifStepsPerm('" + st + "')");
    }
  }

  /* Funzioni usate dalla pagina dell'app */
  class Bridge {
    @JavascriptInterface
    public String notif() {
      return notifState();
    }

    @JavascriptInterface
    public void askNotif() {
      runOnUiThread(() -> {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(NOTIF) != PackageManager.PERMISSION_GRANTED) {
          Status.prefs(MainActivity.this).edit().putBoolean("asked", true).apply();
          requestPermissions(new String[] {NOTIF}, 5);
        } else {
          js("window.ifNotif&&ifNotif('" + notifState() + "')");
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
    public void setStatus(String json) {
      Status.save(getApplicationContext(), json);
    }

    @JavascriptInterface
    public void testNotify() {
      Status.test(getApplicationContext());
    }

    @JavascriptInterface
    public String ccGet() {
      Bundle b = ccCall("get", null);
      try {
        JSONObject o = new JSONObject();
        if (b == null) { o.put("ok", false); o.put("why", "missing"); return o.toString(); }
        o.put("ok", b.getBoolean("ok", false));
        o.put("why", b.getString("why", ""));
        o.put("synced", b.getBoolean("synced", false));
        o.put("mag", new JSONArray(b.getString("mag", "[]")));
        o.put("spesa", new JSONArray(b.getString("spesa", "[]")));
        return o.toString();
      } catch (Exception e) {
        return "{\"ok\":false,\"why\":\"error\"}";
      }
    }

    @JavascriptInterface
    public boolean ccOps(String json) {
      Bundle b = ccCall("ops", json);
      return b != null && b.getBoolean("ok", false);
    }

    @JavascriptInterface
    public void openCC() {
      runOnUiThread(() -> {
        try {
          Intent i = getPackageManager().getLaunchIntentForPackage("it.cosacucino.app");
          if (i != null) startActivity(i);
        } catch (Exception e) { }
      });
    }

    @JavascriptInterface
    public String steps() {
      return Steps.json(getApplicationContext());
    }

    @JavascriptInterface
    public String stepsPerm() {
      return stepsState();
    }

    /* accende o spegne il contapassi; se serve chiede il permesso */
    @JavascriptInterface
    public void setAutoSteps(boolean on) {
      runOnUiThread(() -> {
        if (!on) { Steps.setEnabled(MainActivity.this, false); return; }
        if (Build.VERSION.SDK_INT >= 29 && !Steps.permitted(MainActivity.this)) {
          Status.prefs(MainActivity.this).edit().putBoolean("askedSteps", true).apply();
          requestPermissions(new String[] {Steps.PERM}, 6);
          return;
        }
        Steps.setEnabled(MainActivity.this, true);
        readSteps();
        js("window.ifStepsPerm&&ifStepsPerm('" + stepsState() + "')");
      });
    }

    @JavascriptInterface
    public void openAppSettings() {
      runOnUiThread(() -> {
        try {
          startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
        } catch (Exception e) { }
      });
    }

    @JavascriptInterface
    public void wipe() {
      Status.wipe(getApplicationContext());
    }
  }

  @Override
  protected void onActivityResult(int req, int res, Intent data) {
    if (req != PICK || fileCb == null) { super.onActivityResult(req, res, data); return; }
    Uri[] out = null;
    if (res == RESULT_OK) {
      if (data != null && data.getClipData() != null) {
        int n = data.getClipData().getItemCount();
        out = new Uri[n];
        for (int k = 0; k < n; k++) out[k] = data.getClipData().getItemAt(k).getUri();
      } else if (data != null && data.getData() != null) {
        out = new Uri[]{data.getData()};
      } else if (camUri != null && camFile != null && camFile.length() > 0) {
        out = new Uri[]{camUri};
      }
    }
    fileCb.onReceiveValue(out);
    fileCb = null;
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
}
