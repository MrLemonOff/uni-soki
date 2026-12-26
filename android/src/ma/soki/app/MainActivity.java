package ma.soki.app;

import android.view.WindowInsetsController;
import android.view.Window;
import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int PICK_FILE = 1;
    private static final int ASK_MEDIA = 2;
    private static final int ASK_NEAR = 3;
    private static final int ASK_NOTIFY = 4;
    private static final int NEEDED_WEBVIEW = 111;
    private static final long CACHE_LIMIT = 40L * 1024 * 1024;
    private static final int SURFACE = Color.parseColor("#111416");
    private static final int ON_SURFACE = Color.parseColor("#E1E2E5");
    private static final int MUTED = Color.parseColor("#BEC8D0");
    private static final int PRIMARY = Color.parseColor("#BEC8D0");
    private static final int ON_PRIMARY = Color.parseColor("#283238");

    static volatile boolean visible;
    private final String token = UUID.randomUUID().toString();
    private final String nearToken = UUID.randomUUID().toString();
    private final String notifyToken = UUID.randomUUID().toString();
    private Near near;
    private FrameLayout root;
    private WebView web;
    private LinearLayout offline;
    private LinearLayout outdated;
    private Object backCallback;
    private boolean backRegistered;
    private long dialogClosedAt;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest mediaRequest;
    private boolean failed;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(SURFACE);
        setContentView(root);
        fitSystemBars(root);
        try {
            web = buildWeb();
        } catch (Throwable missing) {
            showOutdated(false);
            return;
        }
        offline = buildOffline();
        offline.setVisibility(View.GONE);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        root.addView(offline, new FrameLayout.LayoutParams(-1, -1));
        trimDiskCache();
        if (webViewTooOld()) showOutdated(true);
        else start(state);
    }

    private void start(Bundle state) {
        String target = target(getIntent());
        if (target != null) web.loadUrl(target);
        else if (state == null || web.restoreState(state) == null) web.loadUrl(server());
    }

    private boolean webViewTooOld() {
        Matcher version = Pattern.compile("Chrome/(\\d+)").matcher(web.getSettings().getUserAgentString());
        return version.find() && Integer.parseInt(version.group(1)) < NEEDED_WEBVIEW;
    }

    private void showOutdated(boolean canContinue) {
        boolean systemTooOld = Build.VERSION.SDK_INT < 24;
        outdated = screen();
        outdated.addView(text(R.string.update_title, 22, ON_SURFACE));
        outdated.addView(text(systemTooOld ? R.string.old_android_body : R.string.old_webview_body, 15, MUTED));
        if (!systemTooOld) {
            String id = Build.VERSION.SDK_INT < 29 ? "com.android.chrome" : "com.google.android.webview";
            outdated.addView(button(R.string.update_now, v -> openStore(id)), buttonParams());
        }
        if (canContinue) {
            outdated.addView(button(R.string.open_anyway, v -> {
                root.removeView(outdated);
                outdated = null;
                start(null);
            }), buttonParams());
        }
        root.addView(outdated, new FrameLayout.LayoutParams(-1, -1));
    }

    private void openStore(String id) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id)));
        } catch (Exception e) {
            open(Uri.parse("https://play.google.com/store/apps/details?id=" + id));
        }
    }

    private long sizeOf(File file) {
        File[] children = file.listFiles();
        if (children == null) return file.length();
        long total = 0;
        for (File child : children) total += sizeOf(child);
        return total;
    }

    private void trimDiskCache() {
        if (sizeOf(getCacheDir()) > CACHE_LIMIT) web.clearCache(true);
    }

    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (web != null && level >= TRIM_MEMORY_RUNNING_LOW) web.clearCache(false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String target = target(intent);
        if (web != null && target != null) web.loadUrl(target);
    }

    private void fitSystemBars(View root) {
        if (Build.VERSION.SDK_INT < 30) return;
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    private String server() {
        return getString(R.string.server_url);
    }

    private String target(Intent intent) {
        String href = intent.getStringExtra(Notify.EXTRA_HREF);
        return href != null && href.startsWith("/") && !href.startsWith("//") ? server() + href : null;
    }

    private boolean isServer(Uri uri) {
        Uri home = Uri.parse(server());
        return uri.getHost() != null && uri.getHost().equalsIgnoreCase(home.getHost()) && uri.getPort() == home.getPort();
    }

    private WebView buildWeb() {
        WebView view = new WebView(this);
        view.setBackgroundColor(SURFACE);
        view.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setUserAgentString(settings.getUserAgentString() + " SokiApp/1.0");
        CookieManager.getInstance().setAcceptThirdPartyCookies(view, false);
        view.addJavascriptInterface(new Saver(), "SokiSaver");
        view.addJavascriptInterface(new NearBridge(), "SokiNear");
        view.addJavascriptInterface(new NotifyBridge(), "SokiNotify");
        view.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return request.isForMainFrame() && leaves(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return leaves(Uri.parse(url));
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onReceivedError(WebView v, int code, String description, String url) {
                failed = true;
                showOffline();
            }

            @Override
            public void doUpdateVisitedHistory(WebView v, String url, boolean reload) {
                syncBack();
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) {
                root.removeView(v);
                v.destroy();
                web = null;
                recreate();
                return true;
            }

            @Override
            public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
                failed = false;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                if (failed) return;
                offline.setVisibility(View.GONE);
                web.setVisibility(View.VISIBLE);
                v.evaluateJavascript(saveScript(), null);
                v.evaluateJavascript("window.__sokiNearKey='" + nearToken + "'", null);
                v.evaluateJavascript("window.__sokiNotifyKey='" + notifyToken + "'", null);
            }
        });
        view.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_FILE);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> askMedia(request));
            }
        });
        view.setDownloadListener((url, agent, disposition, type, length) -> {
            if (!URLUtil.isNetworkUrl(url)) return;
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.addRequestHeader("Cookie", CookieManager.getInstance().getCookie(url));
            request.addRequestHeader("User-Agent", agent);
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            String name = URLUtil.guessFileName(url, disposition, type);
            if (Build.VERSION.SDK_INT >= 29) request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
            else request.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, name);
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
        });
        return view;
    }

    private boolean leaves(Uri uri) {
        if (isServer(uri)) return false;
        open(uri);
        return true;
    }

    private boolean allowed(String permission) {
        return Build.VERSION.SDK_INT < 23 || checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    private void open(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
        }
    }

    private void askMedia(PermissionRequest request) {
        if (!isServer(request.getOrigin())) {
            request.deny();
            return;
        }
        List<String> missing = new ArrayList<>();
        for (String resource : request.getResources()) {
            String permission = permissionFor(resource);
            if (permission != null && !allowed(permission)) missing.add(permission);
        }
        mediaRequest = request;
        if (missing.isEmpty()) grantMedia();
        else requestPermissions(missing.toArray(new String[0]), ASK_MEDIA);
    }

    private String permissionFor(String resource) {
        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) return Manifest.permission.CAMERA;
        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) return Manifest.permission.RECORD_AUDIO;
        return null;
    }

    private void grantMedia() {
        if (mediaRequest == null) return;
        List<String> granted = new ArrayList<>();
        for (String resource : mediaRequest.getResources()) {
            String permission = permissionFor(resource);
            if (permission != null && allowed(permission)) granted.add(resource);
        }
        if (granted.isEmpty()) mediaRequest.deny();
        else mediaRequest.grant(granted.toArray(new String[0]));
        mediaRequest = null;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code == ASK_NOTIFY) Stay.start(this);
        if (code == ASK_MEDIA) grantMedia();
        if (code == ASK_NEAR && near != null) new Thread(near::start).start();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != PICK_FILE || fileCallback == null) return;
        fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        fileCallback = null;
    }

    private String saveScript() {
        return "(function(){if(window.__sokiSave)return;window.__sokiSave=1;"
            + "var save=function(a){var n=a.getAttribute('download')||'soki-file';fetch(a.href).then(function(r){return r.blob()}).then(function(b){"
            + "var f=new FileReader();f.onload=function(){SokiSaver.save('" + token + "',n,b.type,String(f.result).split(',')[1]||'')};f.readAsDataURL(b)})};"
            + "var wants=function(a){return a&&a.hasAttribute('download')&&/^(blob|data):/.test(a.href)};"
            + "var click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(wants(this))save(this);else click.call(this)};"
            + "document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(wants(a)){e.preventDefault();save(a)}},true);"
            + "var c=document.createElement('canvas').getContext('2d');var paint=function(){var v=getComputedStyle(document.body).backgroundColor;"
            + "if(v==='rgba(0, 0, 0, 0)')v=getComputedStyle(document.documentElement).backgroundColor;c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);"
            + "var p=c.getImageData(0,0,1,1).data;if(p[3])SokiSaver.bars('" + token + "',p[0],p[1],p[2])};var soon=function(){setTimeout(paint,350)};"
            + "new MutationObserver(soon).observe(document.documentElement,{attributes:true});"
            + "var m=matchMedia('(prefers-color-scheme: light)');if(m.addEventListener)m.addEventListener('change',soon);paint()})()";
    }

    @SuppressWarnings("deprecation")
    private void paintBars(int color) {
        boolean light = Color.red(color) * 299 + Color.green(color) * 587 + Color.blue(color) * 114 > 150000;
        if (light && Build.VERSION.SDK_INT < 26) return;
        root.setBackgroundColor(color);
        Window window = getWindow();
        window.setStatusBarColor(color);
        window.setNavigationBarColor(color);
        if (Build.VERSION.SDK_INT >= 30) {
            int both = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) controller.setSystemBarsAppearance(light ? both : 0, both);
        } else if (Build.VERSION.SDK_INT >= 26) {
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            int now = window.getDecorView().getSystemUiVisibility();
            window.getDecorView().setSystemUiVisibility(light ? now | flags : now & ~flags);
        }
    }

    private Near near() {
        if (near == null) near = new Near(this, json -> runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript("window.__sokiNear&&window.__sokiNear(" + json + ")", null);
        }));
        return near;
    }

    private void startNear() {
        List<String> missing = new ArrayList<>();
        for (String permission : Near.permissions()) {
            if (!allowed(permission)) missing.add(permission);
        }
        Near link = near();
        if (missing.isEmpty()) new Thread(link::start).start();
        else requestPermissions(missing.toArray(new String[0]), ASK_NEAR);
    }

    private class NearBridge {
        @JavascriptInterface
        public void call(String key, String json) {
            if (!nearToken.equals(key)) return;
            try {
                JSONObject op = new JSONObject(json);
                String kind = op.optString("op");
                if ("start".equals(kind)) runOnUiThread(MainActivity.this::startNear);
                if ("stop".equals(kind) && near != null) near.stop();
                if ("send".equals(kind) && near != null) near.send(op.optString("link"), op.optString("line"));
                if ("close".equals(kind) && near != null) near.close(op.optString("link"));
            } catch (JSONException ignored) {
            }
        }
    }

    private class NotifyBridge {
        @JavascriptInterface
        public boolean allowed(String key) {
            return notifyToken.equals(key) && Notify.allowed(MainActivity.this);
        }

        @JavascriptInterface
        public void enable(String key) {
            if (!notifyToken.equals(key)) return;
            runOnUiThread(() -> {
                Notify.enable(MainActivity.this);
                if (Build.VERSION.SDK_INT >= 33 && !MainActivity.this.allowed("android.permission.POST_NOTIFICATIONS"))
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, ASK_NOTIFY);
            });
        }

        @JavascriptInterface
        public void disable(String key) {
            if (notifyToken.equals(key)) Notify.disable(MainActivity.this);
        }

        @JavascriptInterface
        public void show(String key, String id, String title, String body, String href) {
            if (notifyToken.equals(key)) Notify.show(MainActivity.this, id, title, body, href);
        }
    }

    private class Saver {
        @JavascriptInterface
        public void bars(String key, int red, int green, int blue) {
            if (token.equals(key)) runOnUiThread(() -> paintBars(Color.rgb(red, green, blue)));
        }

        @JavascriptInterface
        public void save(String key, String name, String type, String data) {
            if (!token.equals(key)) return;
            String safe = name.replaceAll("[\\\\/:*?\"<>|]", "-");
            try {
                write(safe, type, Base64.decode(data, Base64.DEFAULT));
                toast(getString(R.string.saved, safe));
            } catch (Exception e) {
                toast(getString(R.string.save_failed));
            }
        }
    }

    private void write(String name, String type, byte[] bytes) throws Exception {
        OutputStream out;
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            values.put(MediaStore.MediaColumns.MIME_TYPE, type == null || type.isEmpty() ? "application/octet-stream" : type);
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            out = getContentResolver().openOutputStream(uri);
        } else {
            out = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), name));
        }
        try (OutputStream stream = out) {
            stream.write(bytes);
        }
    }

    private void toast(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private TextView text(int res, int size, int color) {
        TextView view = new TextView(this);
        view.setText(res);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setGravity(Gravity.CENTER);
        view.setPadding(0, dp(6), 0, dp(6));
        return view;
    }

    private LinearLayout screen() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(SURFACE);
        box.setPadding(dp(24), dp(24), dp(24), dp(24));
        return box;
    }

    private Button button(int label, View.OnClickListener action) {
        Button view = new Button(this);
        view.setText(label);
        view.setAllCaps(false);
        view.setTextSize(16);
        view.setBackgroundResource(R.drawable.button);
        view.setTextColor(ON_PRIMARY);
        view.setOnClickListener(action);
        return view;
    }

    private LinearLayout.LayoutParams buttonParams() {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, dp(52));
        params.topMargin = dp(16);
        return params;
    }

    private LinearLayout buildOffline() {
        LinearLayout box = screen();
        box.addView(text(R.string.offline_title, 22, ON_SURFACE));
        box.addView(text(R.string.offline_body, 15, MUTED));
        box.addView(button(R.string.retry, v -> retry()), buttonParams());
        return box;
    }

    private void showOffline() {
        paintBars(SURFACE);
        offline.setVisibility(View.VISIBLE);
        web.setVisibility(View.INVISIBLE);
        syncBack();
    }

    private void retry() {
        offline.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        String url = web.getUrl();
        if (url != null && url.startsWith(server())) web.reload();
        else web.loadUrl(server());
    }

    private boolean pageShown() {
        return web != null && offline != null && offline.getVisibility() != View.VISIBLE;
    }

    private void stepBack() {
        if (SystemClock.elapsedRealtime() - dialogClosedAt < 1500) {
            leavePage();
            return;
        }
        web.evaluateJavascript("(function(){var a=document.querySelectorAll('[role=dialog]');if(!a.length)return false;"
                + "var d=a[a.length-1],t=d.contains(document.activeElement)?document.activeElement:d;"
                + "t.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true})()", closed -> {
            if ("true".equals(closed)) dialogClosedAt = SystemClock.elapsedRealtime();
            else leavePage();
        });
    }

    private void leavePage() {
        if (web.canGoBack()) web.goBack();
        else if (Build.VERSION.SDK_INT >= 31) moveTaskToBack(true);
        else finish();
    }

    private void syncBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        if (backCallback == null) backCallback = (OnBackInvokedCallback) () -> stepBack();
        boolean wanted = pageShown();
        if (wanted == backRegistered) return;
        OnBackInvokedCallback callback = (OnBackInvokedCallback) backCallback;
        if (wanted) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, callback);
        else getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(callback);
        backRegistered = wanted;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (pageShown()) stepBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
        Stay.start(this);
    }

    @Override
    protected void onPause() {
        super.onPause();
        visible = false;
        CookieManager.getInstance().flush();
    }

    @Override
    protected void onDestroy() {
        if (near != null) near.stop();
        if (web != null) {
            root.removeView(web);
            web.destroy();
        }
        super.onDestroy();
    }
}
