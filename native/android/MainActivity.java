package dev.enzonic.mizanapp;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.provider.Settings;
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
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(5,7,13));
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets edges=insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left,edges.top,edges.right,edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        root.addView(web, -1, -1);
        setContentView(root);
        Reminders.channels(this);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // Report the installed package version, not a hard-coded shell generation.
        String installedVersion = "1.2.0";
        try {
            String actual = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            if (actual != null && !actual.isEmpty()) installedVersion = actual;
        } catch (PackageManager.NameNotFoundException ignored) {}
        settings.setUserAgentString(settings.getUserAgentString() + " MizanShell/" + installedVersion + " MizanAlarms/1 MizanPrayerPlan/1");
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
                // Material You: hand the phone's main colour to the page (Android 12+), used by "هم‌رنگ سیستم".
                if (Build.VERSION.SDK_INT >= 31) {
                    try {
                        int c = getResources().getColor(android.R.color.system_accent1_600, getTheme());
                        w.evaluateJavascript(String.format("window.mizanSystemAccent='#%06x'", c & 0xFFFFFF), null);
                    } catch (Exception ignored) { }
                }
                // Route exports to Android's document picker. No filesystem access from JavaScript.
                w.evaluateJavascript("if(window.M){window.M.download=(name,content,type)=>new Promise(resolve=>{"
                    + "if(window.M.exportFinished)return resolve(false);"
                    + "window.M.exportFinished=ok=>{delete window.M.exportFinished;resolve(ok);};"
                    + "if(prompt('mizan-export',JSON.stringify({name,content,type}))!=='ok')"
                    + "{window.M.toast('ذخیرهٔ فایل ممکن نشد.');window.M.exportFinished(false);}});}", null);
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
                if ("mizan-reminders".equals(message)) {
                    if(!trusted(url)||!trusted(w.getUrl())||value==null||value.length()>4096) result.cancel();
                    else try { result.confirm(reminders(new JSONObject(value))); }
                    catch(Exception invalid){ result.cancel(); }
                    return true;
                }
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

    private String reminders(JSONObject request) throws Exception {
        String action=request.getString("action");
        SharedPreferences sp=Reminders.prefs(this);
        NotificationManager manager=Reminders.nm(this);
        if("sync".equals(action)){
            String config=request.getJSONObject("config").toString();
            if(!config.equals(sp.getString("config",""))){
                Reminders.decode(config);
                sp.edit().putString("config",config).apply();
                Reminders.refresh(this,false);
            }
        } else if("test".equals(action)){
            if(manager.areNotificationsEnabled()) Reminders.show(this,"test",0,"اعلان آزمایشی میزان");
        } else if(!"status".equals(action)) web.post(()->openSettings(action));
        JSONObject status=new JSONObject().put("enabled",manager.areNotificationsEnabled())
            .put("exact",Reminders.exact(this));
        for(String id:Planner.CHANNELS){
            NotificationChannel channel=manager.getNotificationChannel(id);
            status.put(id,channel!=null && channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
        }
        return status.toString();
    }

    private void openSettings(String action){
        if(!trusted(web.getUrl())||isFinishing())return;
        try{
            if("allow".equals(action) && Build.VERSION.SDK_INT>=33 &&
                !Reminders.prefs(this).getBoolean("asked",false)){
                Reminders.prefs(this).edit().putBoolean("asked",true).apply();
                requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},4);
                return;
            }
            Intent i=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName());
            if("exact".equals(action) && Build.VERSION.SDK_INT>=31)
                i=new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName()));
            else if(java.util.Arrays.asList(Planner.CHANNELS).contains(action))
                i.setAction(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_CHANNEL_ID,action);
            else if(!"allow".equals(action)&&!"settings".equals(action))return;
            startActivity(i);
        } catch(ActivityNotFoundException|SecurityException e){
            Toast.makeText(this,"تنظیمات میزان را در اندروید باز کنید.",Toast.LENGTH_LONG).show();
        }
    }
    private void updateStatus(){
        Reminders.refresh(this,false);
        if(web!=null && trusted(web.getUrl())) web.evaluateJavascript("window.M && window.M.androidRefresh && window.M.androidRefresh()",null);
    }
    @Override protected void onResume(){
        super.onResume();
        updateStatus();
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results) {
        super.onRequestPermissionsResult(code,names,results);
        if(code==4) updateStatus();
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
            if (uri==null) { finishExport(false); return; }
            new Thread(() -> {
                try (OutputStream out=getContentResolver().openOutputStream(uri,"wt")) {
                    out.write(bytes);
                } catch (Exception e) {
                    runOnUiThread(() -> { Toast.makeText(this,"فایل ذخیره نشد.",Toast.LENGTH_LONG).show(); finishExport(false); });
                    return;
                }
                runOnUiThread(() -> finishExport(true));
            }).start();
        }
    }
    private void finishExport(boolean success) {
        if (!isDestroyed() && trusted(web.getUrl())) web.evaluateJavascript(
            "window.M && window.M.exportFinished && window.M.exportFinished("+success+")", null);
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
