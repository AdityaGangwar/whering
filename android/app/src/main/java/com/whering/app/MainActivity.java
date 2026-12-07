package com.whering.app;

import android.annotation.SuppressLint;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class MainActivity extends BridgeActivity {

    private static final String HOST_ANDROID_ID_SHA256 =
        "91f90d2295b4daf21ca4341ca187d107752ae0ad5e4199dd02287c1cf689f66b";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (this.bridge != null) {
            WebView webView = this.bridge.getWebView();
            if (webView != null) {
                webView.addJavascriptInterface(new HostDeviceBridge(), "WheringNativeHost");
            }
        }
    }

    private final class HostDeviceBridge {
        @JavascriptInterface
        public boolean isAuthorizedHostDevice() {
            try {
                @SuppressLint("HardwareIds")
                String androidId = Settings.Secure.getString(
                    getContentResolver(),
                    Settings.Secure.ANDROID_ID
                );
                if (androidId == null || androidId.isEmpty()) {
                    return false;
                }
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                byte[] hashBytes = digest.digest(androidId.trim().getBytes(StandardCharsets.UTF_8));
                StringBuilder hex = new StringBuilder(hashBytes.length * 2);
                for (byte b : hashBytes) {
                    hex.append(String.format("%02x", b));
                }
                return HOST_ANDROID_ID_SHA256.equals(hex.toString());
            } catch (Exception e) {
                return false;
            }
        }
    }
}
