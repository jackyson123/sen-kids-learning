package com.jackyson.senkidslearning;

import android.Manifest;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.os.Parcelable;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView; import com.google.android.gms.auth.api.signin.GoogleSignIn; import com.google.android.gms.auth.api.signin.GoogleSignInAccount; import com.google.android.gms.auth.api.signin.GoogleSignInClient; import com.google.android.gms.auth.api.signin.GoogleSignInOptions; import com.google.android.gms.common.api.ApiException; import com.google.android.gms.tasks.Task; import org.json.JSONObject;
import android.webkit.WebViewClient;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.Locale;
import java.util.Set;

/**
 * 原生 WebView 包裝：SEN 兒童學習網站喺 app 自己嘅 WebView 入面開。
 *
 * 點解唔用 TWA：TWA 其實係 Chrome 嘅分頁，資料（localStorage：星星、進度、錄音、
 * 六樣新工具嘅記錄）全部存喺 Chrome，一清 Chrome 緩存／資料就冇晒。
 * WebView 嘅儲存空間係 app 自己嘅（/data/data/com.jackyson.senkidslearning/），
 * 清 Chrome 唔會掂到佢。刪 app 或者喺設定清呢個 app 嘅資料先會冇，
 * 所以 app 入面本身有匯出備份功能，建議家長定期匯出。
 *
 * 為咗喺 WebView 入面功能齊全，呢個 Activity 另外做埋：
 * - 語音辨識橋（AndroidSpeech）：WebView 冇 webkitSpeechRecognition，
 *   語音答題改用 Android 內置 SpeechRecognizer（廣東話 yue-Hant-HK）。
 * - 下載橋（AndroidDownload）：WebView 下載唔到 blob 檔案（PDF 報告、備份 JSON、
 *   閃卡 HTML），㩒下載掣嗰陣經呢個橋寫入「下載」資料夾。
 * - 影相／揀相：onShowFileChooser 支援影相（FileProvider）同相簿揀相。
 * - 錄音：getUserMedia 經 onPermissionRequest 批出咪權限。
 */
public class MainActivity extends AppCompatActivity {

    private static final String START_URL = "https://sen-kids-learning.vercel.app/";
    private static final String SITE_HOST = "sen-kids-learning.vercel.app";

    private static final int PERMISSION_REQUEST_CODE = 101;
    private static final int FILE_CHOOSER_REQUEST_CODE = 100;

    private WebView webView;
    private ValueCallback<Uri[]> fileChooserCallback;
    private Uri cameraPhotoUri;

    /** 攔截 blob 下載：將 <a download> 嘅 blob 連結經 AndroidDownload 橋寫入檔案。 */
    private static final String DOWNLOAD_HOOK_JS = """
            (function(){
              if(window.__senDlHook) return; window.__senDlHook = true;
              var oc = HTMLAnchorElement.prototype.click;
              HTMLAnchorElement.prototype.click = function(){
                try{
                  if(this.download && this.href && this.href.indexOf('blob:') === 0
                      && window.AndroidDownload && window.AndroidDownload.saveBase64){
                    var a = this;
                    fetch(a.href).then(function(r){ return r.blob(); }).then(function(b){
                      var rd = new FileReader();
                      rd.onload = function(){
                        try{ window.AndroidDownload.saveBase64(a.download, String(rd.result).split(',')[1] || ''); }
                        catch(e){ oc.call(a); }
                      };
                      rd.onerror = function(){ oc.call(a); };
                      rd.readAsDataURL(b);
                    }).catch(function(){ oc.call(a); });
                    return;
                  }
                }catch(e){}
                oc.call(this);
              };
            })();
            """;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // 開機保護：如果 WebView 開唔到（例如呢部電話未有可用的 WebView），
        // 唔好即閃退，顯示原因等家長截圖。
        try {
            startWebView(savedInstanceState);
        } catch (Throwable t) {
            showFatalError(t);
        }
    }

    private void startWebView(Bundle savedInstanceState) {
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true); // localStorage：資料存喺 app 自己嘅儲存空間
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);

        webView.addJavascriptInterface(new SpeechBridge(), "AndroidSpeech");
        webView.addJavascriptInterface(new DownloadBridge(), "AndroidDownload");
        webView.addJavascriptInterface(new TtsBridge(), "AndroidTts");
        webView.addJavascriptInterface(new AppBridge(), "AndroidApp"); webView.addJavascriptInterface(new AndroidGoogle(), "AndroidGoogle");
        initTts();
        webView.setWebViewClient(new AppWebViewClient());
        webView.setWebChromeClient(new AppWebChromeClient());
        webView.setDownloadListener(new AppDownloadListener());

        ensurePermissions();

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) webView.destroy();
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) {}
        super.onDestroy();
    }

    /** 開唔到 app 嗰陣顯示原因，唔好靜靜雞閃退。 */
    private void showFatalError(Throwable t) {
        String reason = (t == null) ? "未知原因" : String.valueOf(t);
        String msg = "開唔到 SEN 兒童學習。\n\n原因：\n" + reason
                + "\n\n最常見係呢部電話未有可用的 WebView：請去 Play Store 更新 Chrome 或者「Android System WebView」，再開過。\n\n請將呢個畫面截圖畀 Muse 睇。";
        TextView tv = new TextView(this);
        tv.setText(msg);
        tv.setTextSize(16);
        tv.setPadding(48, 48, 48, 48);
        ScrollView sv = new ScrollView(this);
        sv.addView(tv);
        setContentView(sv);
    }

    private void ensurePermissions() {
        ArrayList<String> missing = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            missing.add(Manifest.permission.RECORD_AUDIO);
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                != PackageManager.PERMISSION_GRANTED) {
            missing.add(Manifest.permission.CAMERA);
        }
        if (!missing.isEmpty()) {
            ActivityCompat.requestPermissions(
                    this, missing.toArray(new String[0]), PERMISSION_REQUEST_CODE);
        }
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "開唔到呢條連結。", Toast.LENGTH_SHORT).show();
        }
    }

    // ---------- WebViewClient：站內連結留喺 app，站外連結用瀏覽器開 ----------

    private class AppWebViewClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String host = uri.getHost() == null ? "" : uri.getHost();
            if (host.equals(SITE_HOST) || host.endsWith("." + SITE_HOST)) {
                return false;
            }
            openExternal(uri.toString());
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            view.evaluateJavascript(DOWNLOAD_HOOK_JS, null);
        }
    }

    // ---------- WebChromeClient：影相揀相、咪權限、新視窗 ----------

    private class AppWebChromeClient extends WebChromeClient {

        @Override
        public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback,
                                         FileChooserParams fileChooserParams) {
            if (fileChooserCallback != null) fileChooserCallback.onReceiveValue(null);
            fileChooserCallback = filePathCallback;

            Intent captureIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            cameraPhotoUri = null;
            if (captureIntent.resolveActivity(getPackageManager()) != null) {
                try {
                    File photoFile = createImageFile();
                    cameraPhotoUri = FileProvider.getUriForFile(
                            MainActivity.this,
                            getPackageName() + ".fileprovider", photoFile);
                    captureIntent.putExtra(MediaStore.EXTRA_OUTPUT, cameraPhotoUri);
                    captureIntent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                } catch (Exception e) {
                    captureIntent = null;
                }
            }

            Intent contentIntent = new Intent(Intent.ACTION_GET_CONTENT);
            contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
            contentIntent.setType("image/*");

            Intent chooser;
            if (captureIntent != null) {
                chooser = Intent.createChooser(contentIntent, "選擇圖片");
                chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS,
                        new Parcelable[]{captureIntent});
            } else {
                chooser = Intent.createChooser(contentIntent, "選擇圖片");
            }
            startActivityForResult(chooser, FILE_CHOOSER_REQUEST_CODE);
            return true;
        }

        @Override
        public void onPermissionRequest(PermissionRequest request) {
            String[] resources = request.getResources();
            ArrayList<String> grant = new ArrayList<>();
            for (String resource : resources) {
                if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)
                        && ContextCompat.checkSelfPermission(MainActivity.this,
                                Manifest.permission.RECORD_AUDIO)
                                == PackageManager.PERMISSION_GRANTED) {
                    grant.add(resource);
                }
            }
            if (grant.isEmpty()) {
                request.deny();
            } else {
                request.grant(grant.toArray(new String[0]));
            }
        }

        @Override
        public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture,
                                      Message resultMsg) {
            // target="_blank" 嘅連結（例如意見箱去 GitHub）：用系統瀏覽器開。
            WebView.HitTestResult result = view.getHitTestResult();
            String url = result != null ? result.getExtra() : null;
            if (url != null && !url.isEmpty()) openExternal(url);
            return false;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (fileChooserCallback == null) return;
            Uri[] results = null;
            if (resultCode == RESULT_OK) {
                if (data != null && data.getData() != null) {
                    results = new Uri[]{data.getData()};
                } else if (cameraPhotoUri != null) {
                    results = new Uri[]{cameraPhotoUri};
                }
            }
            fileChooserCallback.onReceiveValue(results);
            fileChooserCallback = null;
            cameraPhotoUri = null;
        }
    }

    private File createImageFile() throws IOException {
        String stamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
        File dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
        if (dir != null && !dir.exists()) dir.mkdirs();
        return File.createTempFile("sen-photo-" + stamp + "-", ".jpg", dir);
    }

    // ---------- 下載 ----------

    private class AppDownloadListener implements DownloadListener {
        @Override
        public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                    String mimetype, long contentLength) {
            if (url != null && url.startsWith("blob:")) {
                // 正常應由 DOWNLOAD_HOOK_JS 攔截；呢度係後備。
                String name = URLUtil.guessFileName(url, contentDisposition, mimetype);
                webView.evaluateJavascript(
                        "(function(){ fetch(" + JSONObject.quote(url) + ")"
                                + ".then(function(r){ return r.blob(); })"
                                + ".then(function(b){ var rd = new FileReader();"
                                + " rd.onload = function(){"
                                + " window.AndroidDownload.saveBase64(" + JSONObject.quote(name)
                                + ", String(rd.result).split(',')[1] || ''); };"
                                + " rd.readAsDataURL(b); }); })();",
                        null);
                return;
            }
            try {
                String fileName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                request.setMimeType(mimetype);
                request.addRequestHeader("User-Agent", userAgent);
                request.setTitle(fileName);
                request.setNotificationVisibility(
                        DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(
                        Environment.DIRECTORY_DOWNLOADS, fileName);
                DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                dm.enqueue(request);
                Toast.makeText(MainActivity.this, "開始下載…", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(MainActivity.this, "下載唔到，請再試一次。",
                        Toast.LENGTH_LONG).show();
            }
        }
    }

    // ---------- 語音辨識橋：畀網頁用 Android 內置 SpeechRecognizer ----------

    /* ================= Android 原生語音（讀出） =================
       WebView 嘅 speechSynthesis 喺某啲電話搵唔到廣東話聲會靜音；
       用系統 TextToSpeech 直接讀：有廣東話聲就用廣東話，冇就用普通話聲頂住，
       兩個都冇就回 false，等網頁自己用 speechSynthesis 再試。 */
    private TextToSpeech tts;
    private boolean ttsReady = false;

    private void initTts() {
        try {
            tts = new TextToSpeech(this, status -> ttsReady = (status == TextToSpeech.SUCCESS));
        } catch (Exception e) {
            tts = null;
            ttsReady = false;
        }
    }

    private Voice pickTtsVoice(String lang) {
        if (tts == null) return null;
        Set<Voice> voices;
        try { voices = tts.getVoices(); } catch (Exception e) { return null; }
        if (voices == null || voices.isEmpty()) return null;
        String l = (lang == null) ? "" : lang.toLowerCase();
        boolean wantEn = l.startsWith("en");
        boolean wantCmn = l.contains("cmn") || l.equals("zh-cn");
        if (wantEn) {
            for (Voice v : voices) { if ("en".equalsIgnoreCase(v.getLocale().getLanguage())) return v; }
            return null;
        }
        if (!wantCmn) {
            for (Voice v : voices) { if ("yue".equalsIgnoreCase(v.getLocale().getLanguage())) return v; }
            for (Voice v : voices) { Locale loc = v.getLocale(); if ("zh".equalsIgnoreCase(loc.getLanguage()) && ("HK".equalsIgnoreCase(loc.getCountry()) || "TW".equalsIgnoreCase(loc.getCountry()))) return v; }
        }
        for (Voice v : voices) { if ("zh".equalsIgnoreCase(v.getLocale().getLanguage())) return v; }
        return null;
    }

    private class TtsBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return tts != null && ttsReady;
        }

        @JavascriptInterface
        public boolean speak(String text, String lang, float rate) {
            if (tts == null || !ttsReady || text == null || text.trim().isEmpty()) return false;
            try {
                Voice voice = pickTtsVoice(lang);
                if (voice == null) return false;
                tts.setVoice(voice);
                tts.setSpeechRate(rate > 0 ? rate : 0.9f);
                tts.setPitch(1.05f);
                return tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "sen-tts") == TextToSpeech.SUCCESS;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void stop() {
            try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
        }
    }

    private class SpeechBridge {
        private SpeechRecognizer recognizer;
        private boolean listening = false;
        private final Handler mainHandler = new Handler(Looper.getMainLooper());

        @JavascriptInterface
        public boolean isAvailable() {
            return SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
        }

        @JavascriptInterface
        public void start(final String lang) {
            mainHandler.post(() -> {
                if (ContextCompat.checkSelfPermission(MainActivity.this,
                        Manifest.permission.RECORD_AUDIO)
                        != PackageManager.PERMISSION_GRANTED) {
                    ActivityCompat.requestPermissions(MainActivity.this,
                            new String[]{Manifest.permission.RECORD_AUDIO},
                            PERMISSION_REQUEST_CODE);
                    callJsError("not-allowed");
                    return;
                }
                if (!SpeechRecognizer.isRecognitionAvailable(MainActivity.this)) {
                    callJsError("error");
                    return;
                }
                stopInternal();
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                        RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,
                        lang == null || lang.isEmpty() ? "yue-Hant-HK" : lang);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
                recognizer = SpeechRecognizer.createSpeechRecognizer(MainActivity.this);
                recognizer.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle params) {}
                    @Override public void onBeginningOfSpeech() {}
                    @Override public void onRmsChanged(float rmsdB) {}
                    @Override public void onBufferReceived(byte[] buffer) {}
                    @Override public void onEndOfSpeech() {}
                    @Override public void onPartialResults(Bundle partialResults) {}
                    @Override public void onEvent(int eventType, Bundle params) {}

                    @Override
                    public void onResults(Bundle results) {
                        if (!listening) return;
                        listening = false;
                        ArrayList<String> matches = results != null
                                ? results.getStringArrayList(
                                        SpeechRecognizer.RESULTS_RECOGNITION)
                                : null;
                        if (matches == null) matches = new ArrayList<>();
                        callJsResult(matches);
                        stopInternal();
                    }

                    @Override
                    public void onError(int error) {
                        if (!listening) return;
                        listening = false;
                        String code = "error";
                        if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                            code = "not-allowed";
                        } else if (error == SpeechRecognizer.ERROR_NO_MATCH
                                || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                            code = "no-speech";
                        }
                        callJsError(code);
                        stopInternal();
                    }
                });
                listening = true;
                recognizer.startListening(intent);
            });
        }

        @JavascriptInterface
        public void stop() {
            mainHandler.post(this::stopInternal);
        }

        private void stopInternal() {
            listening = false;
            if (recognizer != null) {
                try { recognizer.cancel(); } catch (Exception ignored) {}
                try { recognizer.destroy(); } catch (Exception ignored) {}
                recognizer = null;
            }
        }

        private void callJsResult(ArrayList<String> alts) {
            String json = new JSONArray(alts).toString();
            mainHandler.post(() -> {
                if (webView != null) {
                    webView.evaluateJavascript(
                            "window.__senSpeechResult && window.__senSpeechResult(" + json + ")",
                            null);
                }
            });
        }

        private void callJsError(String code) {
            mainHandler.post(() -> {
                if (webView != null) {
                    webView.evaluateJavascript(
                            "window.__senSpeechError && window.__senSpeechError("
                                    + JSONObject.quote(code) + ")",
                            null);
                }
            });
        }
    }

    // ---------- App 橋（更新通知用）----------
    private static final int RC_GOOGLE = 9001; private GoogleSignInClient googleClient() { GoogleSignInOptions o = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).requestIdToken("688802814894-0cj1cecufhqi77d7ssppptgtctbe5hgm.apps.googleusercontent.com").requestEmail().build(); return GoogleSignIn.getClient(this, o); } private void googleError(String m) { String js = "window.__nativeGoogleError&&window.__nativeGoogleError(" + JSONObject.quote(m) + ")"; if (webView != null) webView.post(() -> webView.evaluateJavascript(js, null)); } public class AndroidGoogle { @JavascriptInterface public void signIn() { runOnUiThread(() -> { try { startActivityForResult(googleClient().getSignInIntent(), RC_GOOGLE); } catch (Exception e) { googleError("登入失敗，請再試一次。"); } }); } @JavascriptInterface public void signOut() { runOnUiThread(() -> { try { googleClient().signOut(); googleClient().revokeAccess(); } catch (Exception ignored) {} }); } } @Override protected void onActivityResult(int req, int res, Intent data) { super.onActivityResult(req, res, data); if (req != RC_GOOGLE) return; Task<GoogleSignInAccount> t = GoogleSignIn.getSignedInAccountFromIntent(data); try { GoogleSignInAccount a = t.getResult(ApiException.class); String tok = a != null ? a.getIdToken() : null; if (tok == null || tok.isEmpty()) googleError("登入失敗，未能取得憑證，請再試一次。"); else { String js = "window.__nativeGoogleIdToken&&window.__nativeGoogleIdToken(" + JSONObject.quote(tok) + ")"; webView.post(() -> webView.evaluateJavascript(js, null)); } } catch (ApiException e) { int c = e.getStatusCode(); if (c == 12501) googleError("已取消登入。"); else if (c == 7) googleError("登入失敗，請檢查網絡後再試。"); else googleError("登入失敗（錯誤 " + c + "），請再試一次。"); } catch (Exception e) { googleError("登入失敗，請再試一次。"); } } private class AppBridge {
        @JavascriptInterface
        public String getVersionName() {
            try {
                String v = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
                return v == null ? "" : v;
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null) return;
            final Uri uri = Uri.parse(url);
            if (!"https".equals(uri.getScheme()) || !"github.com".equals(uri.getHost())) return;
            runOnUiThread(() -> openExternal(url));
        }
    }

    // ---------- 下載橋：將 base64 檔案寫入「下載」資料夾 ----------

    private class DownloadBridge {
        @JavascriptInterface
        public void saveBase64(String filename, String base64) {
            try {
                if (filename == null || filename.isEmpty()) filename = "sen-download";
                byte[] data = Base64.decode(base64, Base64.DEFAULT);
                String mime = guessMime(filename);
                Uri uri;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, filename);
                    values.put(MediaStore.Downloads.MIME_TYPE, mime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH,
                            Environment.DIRECTORY_DOWNLOADS);
                    uri = getContentResolver().insert(
                            MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                } else {
                    File dir = Environment.getExternalStoragePublicDirectory(
                            Environment.DIRECTORY_DOWNLOADS);
                    if (!dir.exists()) dir.mkdirs();
                    uri = Uri.fromFile(new File(dir, filename));
                }
                if (uri == null) throw new IOException("cannot create file");
                try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                    if (os == null) throw new IOException("cannot open file");
                    os.write(data);
                }
                String savedName = filename;
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "已下載到「下載」資料夾：" + savedName, Toast.LENGTH_LONG).show());
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "下載失敗，請再試一次。", Toast.LENGTH_LONG).show());
            }
        }

        private String guessMime(String filename) {
            String lower = filename.toLowerCase(Locale.US);
            if (lower.endsWith(".pdf")) return "application/pdf";
            if (lower.endsWith(".json")) return "application/json";
            if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
            if (lower.endsWith(".txt")) return "text/plain";
            return "application/octet-stream";
        }
    }
}
