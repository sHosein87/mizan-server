package dev.enzonic.mizanapp;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.OutputStream;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOME = "https://mizan-server.enzonic.dev/";
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private byte[] exportBytes;
    private GeolocationPermissions.Callback location;
    private String origin;

    private static boolean trusted(String url) {
        return HOME.equals(url) || HOME.substring(0, HOME.length()-1).equals(url)
            || (url != null && url.startsWith(HOME));
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(5,7,13));
        web.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " MizanShell/1.0");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return !trusted(r.getUrl().toString());
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest r, WebResourceError error) {
                if (!r.isForMainFrame() || isFinishing()) return;
                new AlertDialog.Builder(MainActivity.this).setTitle("میزان")
                    .setMessage("اتصال برقرار نشد. برای اولین اجرا اینترنت را روشن کنید.")
                    .setPositiveButton("تلاش دوباره", (d,i) -> web.loadUrl(HOME))
                    .setNegativeButton("بستن", (d,i) -> finish()).show();
            }
            @Override public void onPageFinished(WebView w, String url) {
                if (!trusted(url)) return;
                // Route exports to Android's document picker. No filesystem access from JavaScript.
                w.evaluateJavascript("if(window.M){window.M.download=(name,content,type)=>{"
                    + "if(prompt('mizan-export',JSON.stringify({name,content,type}))!=='ok')"
                    + "window.M.toast('ذخیرهٔ فایل ممکن نشد.');};}", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!trusted(w.getUrl()) || picker != null) return false;
                picker = callback;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 1);
                } catch (ActivityNotFoundException e) { picker = null; return false; }
                return true;
            }
            @Override public boolean onJsPrompt(WebView w,String url,String message,String value,JsPromptResult result) {
                if (!"mizan-export".equals(message)) return false;
                if (!trusted(url) || !trusted(w.getUrl()) || exportBytes != null) { result.cancel(); return true; }
                try {
                    JSONObject data = new JSONObject(value);
                    String name = data.getString("name");
                    if (!name.matches("mizan-[a-zA-Z0-9_-]+[.](csv|json)")) throw new IllegalArgumentException();
                    exportBytes = data.getString("content").getBytes("UTF-8");
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE, name)
                        .setType(name.endsWith(".csv") ? "text/csv" : "application/json"), 2);
                    result.confirm("ok");
                } catch (Exception e) { exportBytes = null; result.cancel(); }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String site, GeolocationPermissions.Callback cb) {
                if (!trusted(site) || location != null) { cb.invoke(site,false,false); return; }
                if (checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED) {
                    cb.invoke(site,true,false); return;
                }
                location=cb; origin=site;
                requestPermissions(new String[]{android.Manifest.permission.ACCESS_COARSE_LOCATION},3);
            }
        });
        web.loadUrl(HOME);
    }

    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results) {
        super.onRequestPermissionsResult(code,names,results);
        if(code==3 && location!=null) {
            location.invoke(origin,results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED,false);
            location=null;
        }
    }

    @Override protected void onActivityResult(int code,int status,Intent data) {
        super.onActivityResult(code,status,data);
        Uri uri = status==RESULT_OK && data!=null ? data.getData() : null;
        if (code==1 && picker!=null) {
            picker.onReceiveValue(uri==null ? null : new Uri[]{uri});
            picker=null;
        } else if (code==2 && exportBytes!=null) {
            byte[] bytes=exportBytes;
            exportBytes=null;
            if (uri==null) return;
            new Thread(() -> {
                try (OutputStream out=getContentResolver().openOutputStream(uri,"wt")) {
                    out.write(bytes);
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(this,"فایل ذخیره نشد.",Toast.LENGTH_LONG).show());
                }
            }).start();
        }
    }
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
    }
    @Override protected void onDestroy() {
        if (picker!=null) picker.onReceiveValue(null);
        web.destroy();
        super.onDestroy();
    }
}
