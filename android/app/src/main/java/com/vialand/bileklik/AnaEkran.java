package com.vialand.bileklik;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;

/**
 * Canlı siteyi açar, böylece kural değişince APK yenilemek gerekmez.
 * Siteye ulaşılamazsa APK içindeki kopya aynı adresten sunulur.
 */
public class AnaEkran extends Activity {
    private static final String KOK = "https://enesgursoy92-sketch.github.io/yasbileklik/";
    private static final long BEKLEME = 6000;

    // WebView ekranı açık tutamaz ve çubukları boyayamaz: ikisi de telefona aktarılır.
    private static final String KOPRU = "(() => {"
        + "if (window.kopruKuruldu) return; window.kopruKuruldu = true;"
        + "Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => {"
        + "  const k = new EventTarget(); Telefon.acikTut(true);"
        + "  k.release = async () => { Telefon.acikTut(false); k.dispatchEvent(new Event('release')); };"
        + "  return k; } } });"
        + "const m = document.querySelector('meta[name=theme-color]');"
        + "const boya = () => Telefon.boya(m.content, m.content.startsWith('rgb') ? m.content"
        + "  : getComputedStyle(document.documentElement).backgroundColor);"
        + "new MutationObserver(boya).observe(m, { attributes: true }); boya();"
        + "})()";
    private static final String GERI = "(() => {"
        + "if (sonucAcik) yeniMisafir(); else return false; return true; })()";

    private WebView web;
    private volatile boolean yerel = false;
    private final Runnable yavas = this::yereleGec;

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.zemin));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        web.addJavascriptInterface(new Telefon(), "Telefon");
        web.setWebViewClient(new Istemci());
        setContentView(web);
        web.postDelayed(yavas, BEKLEME);
        web.loadUrl(KOK);
    }

    private void yereleGec() {
        web.removeCallbacks(yavas);
        if (yerel) return;
        yerel = true;
        web.stopLoading();
        web.loadUrl(KOK);
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() {
        web.removeCallbacks(yavas);
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript(GERI, sonuc -> { if (!"true".equals(sonuc)) moveTaskToBack(true); });
    }

    private class Istemci extends WebViewClient {
        /** Yalnızca kendi sitemiz açılır. Misafir ağı giriş sayfasına yönlendirirse kopyaya geçilir. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest istek) {
            if (istek.getUrl().toString().startsWith(KOK)) return false;
            if (istek.isRedirect()) web.post(AnaEkran.this::yereleGec);
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest istek) {
            Uri adres = istek.getUrl();
            if (!yerel || !adres.toString().startsWith(KOK)) return null;
            String yol = adres.getPath().substring("/yasbileklik/".length());
            if (yol.isEmpty()) yol = "index.html";
            try {
                return new WebResourceResponse(tur(yol), "utf-8", getAssets().open("site/" + yol));
            } catch (IOException e) {
                return null;
            }
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest istek, WebResourceError hata) {
            if (istek.isForMainFrame()) v.post(AnaEkran.this::yereleGec);
        }

        @Override
        public void onReceivedHttpError(WebView v, WebResourceRequest istek, WebResourceResponse yanit) {
            if (istek.isForMainFrame()) v.post(AnaEkran.this::yereleGec);
        }

        /** Güvenilmeyen bağlantı asla açılmaz. */
        @Override
        public void onReceivedSslError(WebView v, SslErrorHandler yanit, SslError hata) {
            yanit.cancel();
            v.post(AnaEkran.this::yereleGec);
        }

        /** Bellek azalınca sistem sayfayı kapatabilir: uygulama çökmesin, ekran yeniden kurulsun. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail ayrinti) {
            v.removeCallbacks(yavas);
            v.post(AnaEkran.this::recreate);
            return true;
        }

        @Override
        public void onPageFinished(WebView v, String adres) {
            v.evaluateJavascript("typeof kontrolEt === 'function'", tamam -> {
                if (!"true".equals(tamam)) return;
                v.removeCallbacks(yavas);
                v.evaluateJavascript(KOPRU, null);
            });
        }
    }

    private static String tur(String yol) {
        if (yol.endsWith(".html")) return "text/html";
        if (yol.endsWith(".js")) return "text/javascript";
        if (yol.endsWith(".png")) return "image/png";
        return "application/manifest+json";
    }

    private class Telefon {
        @JavascriptInterface
        public void acikTut(boolean acik) {
            runOnUiThread(() -> {
                if (acik) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void boya(String ust, String alt) {
            int u = renk(ust), a = renk(alt);
            runOnUiThread(() -> {
                getWindow().setStatusBarColor(u);
                getWindow().setNavigationBarColor(a);
                getWindow().getDecorView().setSystemUiVisibility(
                    (Color.luminance(u) > 0.4 ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0)
                    | (Color.luminance(a) > 0.4 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
            });
        }
    }

    /** "#rrggbb" veya "rgb(r, g, b)" */
    private static int renk(String s) {
        if (s.startsWith("#")) return Color.parseColor(s);
        String[] p = s.replaceAll("[^0-9,]", "").split(",");
        return Color.rgb(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]));
    }
}
