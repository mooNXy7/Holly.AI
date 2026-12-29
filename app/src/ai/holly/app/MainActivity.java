// language: Java, file: MainActivity.java, target: Android 10+ (minSdk 29, targetSdk 34)
package ai.holly.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Iterator;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.GZIPInputStream;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private static final String TAG = "HollyNative";
    private static final int MAX_BODY = 28 * 1024 * 1024;
    private WebView webView;
    private final ExecutorService pool = Executors.newFixedThreadPool(6);
    private static final int REQ_FILE = 4371;
    private android.webkit.ValueCallback<android.net.Uri[]> fileCallback;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private android.media.MediaPlayer voicePlayer;
    private final Object voiceLock = new Object();
    private volatile int speakSeq = 0;
    private volatile boolean otaCancelled = false;
    private volatile HttpURLConnection otaConn;
    private int insetTop = 0;
    private int insetBottom = 0;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        tts = new TextToSpeech(this, this);
        applyFullscreen();
        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0b0712"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(webView);
        applyFullscreen();

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);

        webView.addJavascriptInterface(new Bridge(), "HollyNative");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                readInsets();
                postInsets();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url != null && url.startsWith("file:///android_asset/")) return false;
                try {
                    startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)));
                } catch (Exception ignored) {}
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(android.webkit.ConsoleMessage m) {
                Log.d(TAG, m.message() + " @" + m.lineNumber());
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView view, android.webkit.ValueCallback<android.net.Uri[]> callback, WebChromeClient.FileChooserParams params) {
                if (fileCallback != null) {
                    try { fileCallback.onReceiveValue(null); } catch (Exception ignored) {}
                }
                fileCallback = callback;
                try {
                    android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
                    i.addCategory(android.content.Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    startActivityForResult(android.content.Intent.createChooser(i, "Escolher imagem"), REQ_FILE);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });
        webView.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onResume() {
        super.onResume();
        applyFullscreen();
        if (webView != null) {
            webView.evaluateJavascript("window.hollyOtaResume && window.hollyOtaResume()", null);
        }
        readInsets();
        postInsets();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyFullscreen();
            readInsets();
            postInsets();
        }
    }

    private void applyFullscreen() {
        try {
            Window win = getWindow();
            WindowManager.LayoutParams lp = win.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            win.setAttributes(lp);
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsetsController c = win.getInsetsController();
                if (c != null) {
                    c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                }
            } else {
                win.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            }
        } catch (Exception ignored) {}
    }

    private void readInsets() {
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsets wi = getWindowManager().getCurrentWindowMetrics().getWindowInsets();
                insetTop = wi.getInsets(WindowInsets.Type.displayCutout()).top;
                insetBottom = wi.getInsets(WindowInsets.Type.mandatorySystemGestures()).bottom;
            } else {
                WindowInsets wi = getWindow().getDecorView().getRootWindowInsets();
                if (wi != null) {
                    if (wi.getDisplayCutout() != null) insetTop = wi.getDisplayCutout().getSafeInsetTop();
                    insetBottom = wi.getSystemGestureInsets().bottom;
                }
            }
        } catch (Exception ignored) {}
    }

    private void postInsets() {
        final String js = "window.hollyInsets&&window.hollyInsets(" + insetTop + "," + insetBottom + ")";
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(js, null);
        });
    }

    @Override
    public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS) {
            ttsReady = true;
            try {
                tts.setAudioAttributes(new android.media.AudioAttributes.Builder()
                    .setUsage(android.media.AudioAttributes.USAGE_MEDIA)
                    .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH).build());
            } catch (Exception ignored) {}
        }
    }

    private static float clampF(float v, float lo, float hi) {
        return v < lo ? lo : (v > hi ? hi : v);
    }

    private Locale localeFor(String lang) {
        if ("en".equals(lang)) return Locale.US;
        if ("es".equals(lang)) return new Locale("es", "ES");
        return new Locale("pt", "BR");
    }

    private android.speech.tts.Voice pickVoice(Locale loc) {
        if (tts == null) return null;
        try {
            java.util.Set<android.speech.tts.Voice> voices = tts.getVoices();
            if (voices == null) return null;
            String wantLang = loc.getLanguage();
            String wantCountry = loc.getCountry();
            android.speech.tts.Voice best = null;
            int bestScore = -1;
            for (android.speech.tts.Voice v : voices) {
                if (v == null || v.getLocale() == null) continue;
                Locale vl = v.getLocale();
                if (!wantLang.equalsIgnoreCase(vl.getLanguage())) continue;
                int score = 0;
                if (wantCountry.equalsIgnoreCase(vl.getCountry())) score += 8;
                int q = v.getQuality();
                if (q >= android.speech.tts.Voice.QUALITY_VERY_HIGH) score += 6;
                else if (q >= android.speech.tts.Voice.QUALITY_HIGH) score += 4;
                else if (q >= android.speech.tts.Voice.QUALITY_NORMAL) score += 2;
                String nm = String.valueOf(v.getName()).toLowerCase();
                if (nm.contains("female") || nm.contains("woman")) score += 3;
                if (v.getFeatures() != null) {
                    try {
                        if (v.getFeatures().contains("embeddedTts")) score += 2;
                    } catch (Exception ignored) {}
                }
                if (score > bestScore) { bestScore = score; best = v; }
            }
            return best;
        } catch (Exception e) {
            return null;
        }
    }

    private void speakLocal(final String text, String lang, float pitch, float rate) {
        if (tts == null || !ttsReady || text == null || text.isEmpty()) return;
        try {
            Locale loc = localeFor(lang);
            tts.setLanguage(loc);
            android.speech.tts.Voice v = pickVoice(loc);
            if (v != null) {
                try { tts.setVoice(v); } catch (Exception ignored) {}
            }
            try { tts.setPitch(clampF(pitch, 0.78f, 1.32f)); } catch (Exception ignored) {}
            tts.setSpeechRate(clampF(rate, 0.78f, 1.30f));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "holly");
        } catch (Exception ignored) {}
    }

    private static java.util.List<String> splitForTts(String text, int max) {
        java.util.List<String> out = new java.util.ArrayList<>();
        String[] sentences = text.split("(?<=[.!?\u2026;:])\\s+");
        StringBuilder cur = new StringBuilder();
        for (String s : sentences) {
            s = s.trim();
            if (s.isEmpty()) continue;
            if (s.length() > max) {
                if (cur.length() > 0) { out.add(cur.toString()); cur.setLength(0); }
                String[] words = s.split("\\s+");
                StringBuilder wcur = new StringBuilder();
                for (String w : words) {
                    while (w.length() > max) {
                        if (wcur.length() > 0) { out.add(wcur.toString()); wcur.setLength(0); }
                        out.add(w.substring(0, max));
                        w = w.substring(max);
                    }
                    if (wcur.length() + (wcur.length() > 0 ? 1 : 0) + w.length() > max) {
                        out.add(wcur.toString());
                        wcur.setLength(0);
                    }
                    if (wcur.length() > 0) wcur.append(' ');
                    wcur.append(w);
                }
                if (wcur.length() > 0) {
                    if (cur.length() + 1 + wcur.length() > max) { out.add(cur.toString()); cur.setLength(0); }
                    if (cur.length() > 0) cur.append(' ');
                    cur.append(wcur);
                }
                continue;
            }
            if (cur.length() + (cur.length() > 0 ? 1 : 0) + s.length() > max) {
                out.add(cur.toString());
                cur.setLength(0);
            }
            if (cur.length() > 0) cur.append(' ');
            cur.append(s);
        }
        if (cur.length() > 0) out.add(cur.toString());
        return out;
    }

    private static String cleanForTts(String text) {
        String t = text == null ? "" : text;
        t = t.replaceAll("\\*+", " ").replaceAll("\\s+", " ").trim();
        return t;
    }

    private File synthNatural(String text, String lang, int seq) throws Exception {
        String clean = cleanForTts(text);
        if (clean.isEmpty()) throw new Exception("empty");
        java.util.List<String> chunks = splitForTts(clean, 180);
        if (chunks.isEmpty()) throw new Exception("empty");
        String tl = "en".equals(lang) ? "en" : ("es".equals(lang) ? "es" : "pt-BR");
        File out = new File(getCacheDir(), "holly_tts_" + System.currentTimeMillis() + ".mp3");
        FileOutputStream fos = new FileOutputStream(out);
        boolean ok = false;
        try {
            for (int i = 0; i < chunks.size(); i++) {
                if (seq != speakSeq) throw new Exception("cancelled");
                String q = java.net.URLEncoder.encode(chunks.get(i), "UTF-8");
                URL u = new URL("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + tl + "&q=" + q);
                HttpURLConnection c = (HttpURLConnection) u.openConnection();
                c.setConnectTimeout(12000);
                c.setReadTimeout(20000);
                c.setInstanceFollowRedirects(true);
                c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36");
                c.setRequestProperty("Accept", "audio/mpeg,*/*");
                c.setRequestProperty("Referer", "https://translate.google.com/");
                int st = c.getResponseCode();
                if (st != 200) throw new Exception("tts http " + st);
                InputStream in = c.getInputStream();
                byte[] buf = new byte[8192];
                int n;
                long got = 0;
                while ((n = in.read(buf)) > 0) {
                    fos.write(buf, 0, n);
                    got += n;
                }
                in.close();
                c.disconnect();
                if (got < 256) throw new Exception("tts empty");
            }
            ok = true;
        } finally {
            try { fos.close(); } catch (Exception ignored) {}
            if (!ok) { try { out.delete(); } catch (Exception ignored) {} }
        }
        if (out.length() < 256) throw new Exception("empty");
        return out;
    }

    private void stopVoicePlayer() {
        android.media.MediaPlayer mp;
        synchronized (voiceLock) { mp = voicePlayer; voicePlayer = null; }
        if (mp != null) {
            try { mp.stop(); } catch (Exception ignored) {}
            try { mp.release(); } catch (Exception ignored) {}
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        if (requestCode == REQ_FILE) {
            if (fileCallback != null) {
                android.net.Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("window.hollyBack && window.hollyBack()", null);
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        ++speakSeq;
        stopVoicePlayer();
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
            ttsReady = false;
        }
        pool.shutdownNow();
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int total = 0, n;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (total > MAX_BODY) throw new Exception("Response too large");
            bos.write(buf, 0, n);
        }
        return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
    }

    private static String jsStr(String s) {
        return JSONObject.quote(s == null ? "" : s);
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(Character.forDigit((b >> 4) & 0xF, 16));
            sb.append(Character.forDigit(b & 0xF, 16));
        }
        return sb.toString();
    }

    private void otaEval(final String js) {
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(js, null);
        });
    }

    private void otaProgress(String id, long done, long total) {
        otaEval("window.__hollyOtaProgress&&window.__hollyOtaProgress(" + jsStr(id) + "," + done + "," + total + ")");
    }

    private void otaDone(String id, boolean ok, String err) {
        otaEval("window.__hollyOtaDone&&window.__hollyOtaDone(" + jsStr(id) + "," + (ok ? "true" : "false") + "," + jsStr(err) + ")");
    }

    private void otaResult(String id, boolean ok, String err) {
        otaEval("window.__hollyOtaResult&&window.__hollyOtaResult(" + jsStr(id) + "," + (ok ? "true" : "false") + "," + jsStr(err) + ")");
    }

    private void deliver(String id, int status, String b64, String err) {
        final String js = "window.__hollyHttp&&window.__hollyHttp(" + jsStr(id) + "," + status + "," + jsStr(b64) + "," + jsStr(err) + ")";
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(js, null);
        });
    }

    private class Bridge {
        @JavascriptInterface
        public void request(final String id, final String url, final String method, final String headersJson, final String body) {
            pool.execute(() -> {
                HttpURLConnection conn = null;
                try {
                    URL u = new URL(url);
                    String proto = u.getProtocol();
                    if (!"http".equals(proto) && !"https".equals(proto)) throw new Exception("Only http/https allowed");
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod(method == null || method.isEmpty() ? "GET" : method.toUpperCase());
                    conn.setConnectTimeout(30000);
                    conn.setReadTimeout(180000);
                    conn.setInstanceFollowRedirects(true);
                    conn.setRequestProperty("Accept-Encoding", "gzip");
                    conn.setRequestProperty("Accept", "*/*");
                    if (headersJson != null && !headersJson.isEmpty()) {
                        JSONObject h = new JSONObject(headersJson);
                        Iterator<String> it = h.keys();
                        while (it.hasNext()) {
                            String k = it.next();
                            conn.setRequestProperty(k, h.optString(k));
                        }
                    }
                    if (body != null && !body.isEmpty() && !"GET".equalsIgnoreCase(method) && !"HEAD".equalsIgnoreCase(method)) {
                        conn.setDoOutput(true);
                        byte[] bytes = body.getBytes("UTF-8");
                        conn.setFixedLengthStreamingMode(bytes.length);
                        try (OutputStream os = conn.getOutputStream()) {
                            os.write(bytes);
                        }
                    }
                    int status = conn.getResponseCode();
                    InputStream in = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
                    byte[] raw;
                    if (in == null) {
                        raw = new byte[0];
                    } else {
                        String enc = conn.getContentEncoding();
                        if (enc != null && enc.toLowerCase().contains("gzip")) in = new GZIPInputStream(in);
                        ByteArrayOutputStream bos = new ByteArrayOutputStream();
                        byte[] buf = new byte[16384];
                        int total = 0, n;
                        while ((n = in.read(buf)) > 0) {
                            total += n;
                            if (total > MAX_BODY) throw new Exception("Response too large");
                            bos.write(buf, 0, n);
                        }
                        in.close();
                        raw = bos.toByteArray();
                    }
                    String b64 = Base64.encodeToString(raw, Base64.NO_WRAP);
                    deliver(id, status, b64, "");
                } catch (Exception e) {
                    deliver(id, 0, "", e.getClass().getSimpleName() + ": " + (e.getMessage() == null ? "" : e.getMessage()));
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }

        @JavascriptInterface
        public void stream(final String id, final String url, final String method, final String headersJson, final String body) {
            pool.execute(() -> {
                HttpURLConnection conn = null;
                try {
                    URL u = new URL(url);
                    String proto = u.getProtocol();
                    if (!"http".equals(proto) && !"https".equals(proto)) throw new Exception("Only http/https allowed");
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod(method == null || method.isEmpty() ? "POST" : method.toUpperCase());
                    conn.setConnectTimeout(30000);
                    conn.setReadTimeout(180000);
                    conn.setInstanceFollowRedirects(true);
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Accept", "text/event-stream, application/json");
                    conn.setRequestProperty("Content-Type", "application/json");
                    conn.setRequestProperty("Accept-Encoding", "identity");
                    if (headersJson != null && !headersJson.isEmpty()) {
                        JSONObject h = new JSONObject(headersJson);
                        Iterator<String> it = h.keys();
                        while (it.hasNext()) {
                            String k = it.next();
                            conn.setRequestProperty(k, h.optString(k));
                        }
                    }
                    byte[] bytes = (body == null ? "" : body).getBytes("UTF-8");
                    conn.setFixedLengthStreamingMode(bytes.length);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(bytes);
                    }
                    final int status = conn.getResponseCode();
                    InputStream raw = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
                    if (status < 200 || status >= 300) {
                        String err = "";
                        if (raw != null) {
                            BufferedReader er = new BufferedReader(new InputStreamReader(raw, "UTF-8"));
                            StringBuilder sb = new StringBuilder();
                            String l;
                            while ((l = er.readLine()) != null && sb.length() < 6000) sb.append(l).append('\n');
                            er.close();
                            err = sb.toString();
                        }
                        final String errB64 = Base64.encodeToString(err.getBytes(java.nio.charset.StandardCharsets.UTF_8), Base64.NO_WRAP);
                        runOnUiThread(() -> {
                            if (webView != null) webView.evaluateJavascript(
                                "window.__hollyStreamEnd&&window.__hollyStreamEnd(" + jsStr(id) + "," + status + "," + jsStr(errB64) + ")", null);
                        });
                        return;
                    }
                    if (raw != null) {
                        String enc = conn.getContentEncoding();
                        if (enc != null && enc.toLowerCase().contains("gzip")) raw = new GZIPInputStream(raw);
                        BufferedReader br = new BufferedReader(new InputStreamReader(raw, "UTF-8"));
                        String line;
                        while ((line = br.readLine()) != null) {
                            final String l = line;
                            runOnUiThread(() -> {
                                if (webView != null) webView.evaluateJavascript(
                                    "window.__hollyStreamChunk&&window.__hollyStreamChunk(" + jsStr(id) + "," + jsStr(l) + ")", null);
                            });
                        }
                        br.close();
                    }
                    runOnUiThread(() -> {
                        if (webView != null) webView.evaluateJavascript(
                            "window.__hollyStreamEnd&&window.__hollyStreamEnd(" + jsStr(id) + ",200,\"\")", null);
                    });
                } catch (Exception e) {
                    final String msg = e.getClass().getSimpleName() + ": " + (e.getMessage() == null ? "" : e.getMessage());
                    final String msgB64 = Base64.encodeToString(msg.getBytes(java.nio.charset.StandardCharsets.UTF_8), Base64.NO_WRAP);
                    runOnUiThread(() -> {
                        if (webView != null) webView.evaluateJavascript(
                            "window.__hollyStreamEnd&&window.__hollyStreamEnd(" + jsStr(id) + ",0," + jsStr(msgB64) + ")", null);
                    });
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }

        @JavascriptInterface
        public void finishApp() {
            runOnUiThread(() -> finish());
        }

        @JavascriptInterface
        public void speak(final String text, final String lang) {
            speakBot(text, lang, 1.0f, 0.98f, false);
        }

        @JavascriptInterface
        public void speakBot(final String text, final String langIn, final double pitchIn, final double rateIn, final boolean natural) {
            if (text == null || text.trim().isEmpty()) return;
            final float pitch = (float) pitchIn;
            final float rate = (float) rateIn;
            final String lang = langIn == null ? "pt" : langIn;
            final int seq = ++speakSeq;
            if (!natural) {
                runOnUiThread(() -> {
                    if (seq != speakSeq) return;
                    stopVoicePlayer();
                    speakLocal(text, lang, pitch, rate);
                });
                return;
            }
            pool.execute(() -> {
                File f = null;
                try {
                    f = synthNatural(text, lang, seq);
                    if (seq != speakSeq) { if (f != null) f.delete(); return; }
                    final File audio = f;
                    runOnUiThread(() -> {
                        if (seq != speakSeq) { audio.delete(); return; }
                        try {
                            stopVoicePlayer();
                            if (tts != null) { try { tts.stop(); } catch (Exception ignored) {} }
                            android.media.MediaPlayer mp = new android.media.MediaPlayer();
                            mp.setAudioAttributes(new android.media.AudioAttributes.Builder()
                                .setUsage(android.media.AudioAttributes.USAGE_MEDIA)
                                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH).build());
                            mp.setDataSource(audio.getAbsolutePath());
                            mp.setOnCompletionListener(m -> {
                                synchronized (voiceLock) { if (voicePlayer == m) voicePlayer = null; }
                                try { m.release(); } catch (Exception ignored) {}
                                audio.delete();
                            });
                            mp.setOnErrorListener((m, what, extra) -> {
                                synchronized (voiceLock) { if (voicePlayer == m) voicePlayer = null; }
                                try { m.release(); } catch (Exception ignored) {}
                                audio.delete();
                                if (seq == speakSeq) speakLocal(text, lang, pitch, rate);
                                return true;
                            });
                            mp.prepare();
                            try {
                                android.media.PlaybackParams pp = mp.getPlaybackParams();
                                pp.setPitch(clampF(pitch, 0.80f, 1.30f));
                                pp.setSpeed(clampF(rate, 0.75f, 1.35f));
                                mp.setPlaybackParams(pp);
                            } catch (Exception ignored) {}
                            synchronized (voiceLock) { voicePlayer = mp; }
                            mp.start();
                        } catch (Exception e) {
                            audio.delete();
                            speakLocal(text, lang, pitch, rate);
                        }
                    });
                } catch (Exception e) {
                    if (f != null) f.delete();
                    if (seq == speakSeq) runOnUiThread(() -> {
                        if (seq == speakSeq) speakLocal(text, lang, pitch, rate);
                    });
                }
            });
        }

        @JavascriptInterface
        public void stopSpeak() {
            ++speakSeq;
            runOnUiThread(() -> {
                stopVoicePlayer();
                if (tts != null) { try { tts.stop(); } catch (Exception ignored) {} }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public String versionInfo() {
            try {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                return "{\"versionCode\":" + pi.getLongVersionCode()
                    + ",\"versionName\":" + jsStr(pi.versionName == null ? "" : pi.versionName) + "}";
            } catch (Exception e) {
                return "{\"versionCode\":0,\"versionName\":\"\"}";
            }
        }

        @JavascriptInterface
        public String otaState() {
            File f = OtaProvider.apkFile(MainActivity.this);
            boolean has = f.exists() && f.length() > 0;
            boolean can = getPackageManager().canRequestPackageInstalls();
            return "{\"hasFile\":" + has + ",\"size\":" + (has ? f.length() : 0) + ",\"canInstall\":" + can + "}";
        }

        @JavascriptInterface
        public void otaOpenPermission() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getPackageName()));
                    startActivity(i);
                } catch (Exception e) {
                    try {
                        startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES));
                    } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void otaDownload(final String id, final String url, final String expectedSha, final long expectedSize) {
            otaCancelled = false;
            pool.execute(() -> {
                HttpURLConnection conn = null;
                File tmp = null;
                try {
                    URL u = new URL(url);
                    String proto = u.getProtocol();
                    if (!"http".equals(proto) && !"https".equals(proto)) throw new Exception("bad_scheme");
                    File dir = OtaProvider.otaDir(MainActivity.this);
                    File target = OtaProvider.apkFile(MainActivity.this);
                    tmp = new File(dir, OtaProvider.APK_NAME + ".tmp");
                    if (tmp.exists()) tmp.delete();
                    conn = (HttpURLConnection) u.openConnection();
                    otaConn = conn;
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(30000);
                    conn.setReadTimeout(60000);
                    conn.setInstanceFollowRedirects(true);
                    conn.setRequestProperty("Accept", "*/*");
                    conn.setRequestProperty("Accept-Encoding", "identity");
                    conn.setRequestProperty("User-Agent", "HollyAiOTA");
                    int status = conn.getResponseCode();
                    if (status < 200 || status >= 300) throw new Exception("http_" + status);
                    long total = conn.getContentLengthLong();
                    if (total <= 0 && expectedSize > 0) total = expectedSize;
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    long done = 0;
                    long lastReport = 0;
                    byte[] buf = new byte[65536];
                    try (InputStream in = conn.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            if (otaCancelled) throw new Exception("cancelled");
                            out.write(buf, 0, n);
                            md.update(buf, 0, n);
                            done += n;
                            long now = System.currentTimeMillis();
                            if (now - lastReport >= 180 || (total > 0 && done >= total)) {
                                lastReport = now;
                                otaProgress(id, done, total);
                            }
                        }
                    }
                    if (otaCancelled) throw new Exception("cancelled");
                    if (expectedSize > 0 && done != expectedSize) throw new Exception("size_mismatch");
                    String got = bytesToHex(md.digest());
                    String want = expectedSha == null ? "" : expectedSha.trim().toLowerCase(Locale.ROOT);
                    if (!want.isEmpty() && !want.equals(got)) throw new Exception("sha256_mismatch");
                    if (target.exists()) target.delete();
                    if (!tmp.renameTo(target)) throw new Exception("rename_failed");
                    tmp = null;
                    otaProgress(id, done, total > 0 ? total : done);
                    otaDone(id, true, "");
                } catch (Exception e) {
                    if (tmp != null && tmp.exists()) tmp.delete();
                    String msg = e.getMessage();
                    if (msg == null || msg.isEmpty()) msg = e.getClass().getSimpleName();
                    otaDone(id, false, msg);
                } finally {
                    if (conn != null) conn.disconnect();
                    otaConn = null;
                }
            });
        }

        @JavascriptInterface
        public void otaInstall(final String id) {
            runOnUiThread(() -> {
                try {
                    File f = OtaProvider.apkFile(MainActivity.this);
                    if (!f.exists() || f.length() == 0) { otaResult(id, false, "missing_file"); return; }
                    if (!getPackageManager().canRequestPackageInstalls()) { otaResult(id, false, "permission"); return; }
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(OtaProvider.apkUri(), OtaProvider.MIME_APK);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                    otaResult(id, true, "");
                } catch (Exception e) {
                    otaResult(id, false, e.getClass().getSimpleName() + ": " + (e.getMessage() == null ? "" : e.getMessage()));
                }
            });
        }

        @JavascriptInterface
        public void otaCancel() {
            otaCancelled = true;
            HttpURLConnection c = otaConn;
            if (c != null) {
                try { c.disconnect(); } catch (Exception ignored) {}
            }
        }

        @JavascriptInterface
        public String platformInfo() {
            return "{\"sdk\":" + android.os.Build.VERSION.SDK_INT + ",\"model\":" + jsStr(android.os.Build.MODEL) + "}";
        }
    }
}
