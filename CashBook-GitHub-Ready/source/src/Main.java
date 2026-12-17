package com.ashikur.amarkhata;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;

public class Main extends Activity {
  WebView w; ValueCallback<Uri[]> pick; String pending;
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true); s.setMediaPlaybackRequiresUserGesture(false);
    w.addJavascriptInterface(new Bridge(), "Android");
    w.setWebViewClient(new WebViewClient() {
      public void onPageFinished(WebView v, String url) { inset(); }
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (!url.startsWith("http")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) {}
        return true;
      }
    });
    w.setWebChromeClient(new WebChromeClient() {
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null);
        pick = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*");
        startActivityForResult(i, 1);
        return true;
      }
    });
    final android.widget.FrameLayout root = new android.widget.FrameLayout(this);
    root.addView(w); setContentView(root);
    android.view.Window win = getWindow();
    win.setStatusBarColor(0);
    try { android.view.WindowManager.LayoutParams lp = win.getAttributes(); lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1); win.setAttributes(lp); } catch (Exception e) {}
    bars(false);
    root.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener() {
      public android.view.WindowInsets onApplyWindowInsets(android.view.View v, android.view.WindowInsets in) {
        top = in.getSystemWindowInsetTop() / getResources().getDisplayMetrics().density;
        v.setPadding(in.getSystemWindowInsetLeft(), 0, in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
        inset();
        return in.consumeSystemWindowInsets();
      }
    });
    w.loadUrl("file:///android_asset/index.html");
  }
  class Bridge {
    boolean lit;
    @JavascriptInterface public void torch() { try {
      android.hardware.camera2.CameraManager c = (android.hardware.camera2.CameraManager) getSystemService(CAMERA_SERVICE);
      for (String id : c.getCameraIdList()) if (Boolean.TRUE.equals(c.getCameraCharacteristics(id).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE))) { c.setTorchMode(id, !lit); lit = !lit; return; }
    } catch (Exception e) {} }
    @JavascriptInterface public void voice() { runOnUiThread(new Runnable(){ public void run(){ try {
      startActivityForResult(new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, "free_form").putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "bn-BD"), 4);
    } catch (Exception e) { Toast.makeText(Main.this, "এই ফোনে ভয়েস ইনপুট নেই", Toast.LENGTH_LONG).show(); } }}); }
    @JavascriptInterface public void widget(String bal) {
      getSharedPreferences("a",0).edit().putString("bal", bal).apply();
      android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(Main.this);
      new Widget().onUpdate(Main.this, m, m.getAppWidgetIds(new ComponentName(Main.this, Widget.class)));
    }
    @JavascriptInterface public boolean drive(String json) {
      try { java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(getCacheDir(), "backup.json")); o.write(json.getBytes("UTF-8")); o.close();
        Uri u = Uri.parse("content://com.ashikur.amarkhata.files/backup.json");
        Intent i = new Intent(Intent.ACTION_SEND); i.setType("application/json"); i.putExtra(Intent.EXTRA_STREAM, u);
        i.setClipData(ClipData.newRawUri("", u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setPackage("com.google.android.apps.docs");
        try { startActivity(i); } catch (ActivityNotFoundException e) { i.setPackage(null); startActivity(Intent.createChooser(i, "ব্যাকআপ পাঠান")); }
        return true;
      } catch (Exception e) { return false; }
    }
    @JavascriptInterface public void setDark(final boolean d) { runOnUiThread(new Runnable(){ public void run(){ bars(d); }}); }
    @JavascriptInterface public void syncAlarms(String json) { getSharedPreferences("a",0).edit().putString("list",json).apply(); Alarms.schedule(Main.this); }
    @JavascriptInterface public void askNotify() { if (android.os.Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 5); }
    @JavascriptInterface public boolean canBio() { return android.os.Build.VERSION.SDK_INT >= 28 && getPackageManager().hasSystemFeature("android.hardware.fingerprint"); }
    @JavascriptInterface public void bio() { runOnUiThread(new Runnable(){ public void run(){ try { Bio.ask(Main.this, new Runnable(){ public void run(){ w.evaluateJavascript("bioOk()", null); }}); } catch (Exception e) {} }}); }
    @JavascriptInterface public void pickFolder() { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), 3); }
    @JavascriptInterface public boolean backup(String name, String json) {
      try { String f = getSharedPreferences("a",0).getString("folder", null); if (f == null) return false;
        Uri t = Uri.parse(f);
        Uri dir = android.provider.DocumentsContract.buildDocumentUriUsingTree(t, android.provider.DocumentsContract.getTreeDocumentId(t));
        Uri doc = android.provider.DocumentsContract.createDocument(getContentResolver(), dir, "application/json", name);
        OutputStream o = getContentResolver().openOutputStream(doc); o.write(json.getBytes("UTF-8")); o.close(); return true;
      } catch (Exception e) { return false; }
    }
    @JavascriptInterface public void sharePdf(String json) {
      try { org.json.JSONArray l = new org.json.JSONArray(json);
        android.graphics.pdf.PdfDocument d = new android.graphics.pdf.PdfDocument();
        android.text.TextPaint tp = new android.text.TextPaint(1); tp.setTextSize(11);
        android.graphics.pdf.PdfDocument.Page pg = null; int y = 0, n = 0;
        for (int i = 0; i < l.length(); i++) {
          android.text.StaticLayout s = new android.text.StaticLayout(l.getString(i), tp, 515, android.text.Layout.Alignment.ALIGN_NORMAL, 1.2f, 0, false);
          if (pg == null || y + s.getHeight() > 800) { if (pg != null) d.finishPage(pg); pg = d.startPage(new android.graphics.pdf.PdfDocument.PageInfo.Builder(595, 842, ++n).create()); y = 40; }
          pg.getCanvas().save(); pg.getCanvas().translate(40, y); s.draw(pg.getCanvas()); pg.getCanvas().restore(); y += s.getHeight() + 4;
        }
        d.finishPage(pg);
        java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(getCacheDir(), "report.pdf")); d.writeTo(o); o.close(); d.close();
        Uri u = Uri.parse("content://com.ashikur.amarkhata.files/report.pdf");
        Intent i = new Intent(Intent.ACTION_SEND); i.setType("application/pdf"); i.putExtra(Intent.EXTRA_STREAM, u);
        i.setClipData(ClipData.newRawUri("", u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(i, "রিপোর্ট পাঠান"));
      } catch (Exception e) {}
    }
    @JavascriptInterface public void copy(String t) {
      ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("khata", t));
    }
    @JavascriptInterface public void save(String name, String type, String text) {
      pending = text;
      Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
      i.addCategory(Intent.CATEGORY_OPENABLE);
      i.setType(name.endsWith(".csv") ? "text/csv" : "application/json");
      i.putExtra(Intent.EXTRA_TITLE, name);
      startActivityForResult(i, 2);
    }
  }
  float top;
  void inset() { w.evaluateJavascript("document.documentElement.style.setProperty('--sat','" + top + "px')", null); }
  void bars(boolean dark) {
    getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE | android.view.View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | (dark ? 0 : 0x2000 | 0x10));
    getWindow().setNavigationBarColor(dark ? 0xFF0F172A : 0xFFFFFFFF);
  }
  protected void onActivityResult(int req, int res, Intent d) {
    Uri u = (res == RESULT_OK && d != null) ? d.getData() : null;
    if (req == 4 && res == RESULT_OK && d != null) {
      java.util.ArrayList<String> r = d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
      if (r != null && !r.isEmpty()) w.evaluateJavascript("voiceOk(" + org.json.JSONObject.quote(r.get(0)) + ")", null);
    }
    if (req == 3 && u != null) {
      getContentResolver().takePersistableUriPermission(u, 3);
      getSharedPreferences("a",0).edit().putString("folder", u.toString()).apply();
      w.evaluateJavascript("folderOk()", null);
    }
    if (req == 1 && pick != null) { pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null; }
    if (req == 2 && u != null && pending != null) {
      try { OutputStream o = getContentResolver().openOutputStream(u); o.write(pending.getBytes("UTF-8")); o.close();
        Toast.makeText(this, "ফাইল সেভ হয়েছে", Toast.LENGTH_SHORT).show();
      } catch (Exception e) { Toast.makeText(this, "ফাইল সেভ হয়নি", Toast.LENGTH_LONG).show(); }
    }
  }
  public void onBackPressed() {
    w.evaluateJavascript("window.appBack?appBack():false", new ValueCallback<String>() { public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); }});
  }
}
