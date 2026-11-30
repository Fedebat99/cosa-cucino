package it.informa.app;

import android.app.Activity;
import android.content.Intent;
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
