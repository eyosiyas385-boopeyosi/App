package com.saapp.mobile;

import android.graphics.Color;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private int lastImeInsetDp = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(Color.BLACK),
            SystemBarStyle.dark(Color.BLACK)
        );
        super.onCreate(savedInstanceState);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new NotificationSoundBridge(), "AndroidNotify");
        }

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(false);
            controller.setAppearanceLightNavigationBars(false);
        }

        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.BLACK);
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
                Insets bars = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());

                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);

                int imePx = Math.max(0, ime.bottom - bars.bottom);
                float density = getResources().getDisplayMetrics().density;
                int imeDp = density > 0f ? Math.round(imePx / density) : 0;
                if (imeDp != lastImeInsetDp) {
                    lastImeInsetDp = imeDp;
                    pushImeInsetToWebView(imeDp);
                }

                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(content);
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (lastImeInsetDp >= 0) {
            pushImeInsetToWebView(lastImeInsetDp);
        }
    }

    private void pushImeInsetToWebView(int imeDp) {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        String js = "document.documentElement.style.setProperty('--ime-inset','" + imeDp + "px');"
            + "window.dispatchEvent(new CustomEvent('android-ime-inset',{detail:" + imeDp + "}));";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private class NotificationSoundBridge {
        @JavascriptInterface
        public boolean play() {
            try {
                Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
                if (uri == null) return false;
                Ringtone ringtone = RingtoneManager.getRingtone(getApplicationContext(), uri);
                if (ringtone == null) return false;
                ringtone.play();
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }
}

