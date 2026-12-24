#!/usr/bin/env python3
"""
Patches the Capacitor-generated android/ project so the WebView
(and getUserMedia camera/mic/screen-share calls in script.js) actually work:
  1. Adds CAMERA / RECORD_AUDIO permissions + camera feature to AndroidManifest.xml
  2. Replaces MainActivity.java with a version that requests runtime
     permissions and grants WebView permission requests (onPermissionRequest).
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "android/app/src/main/AndroidManifest.xml"

PERMISSIONS = """    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
"""

def patch_manifest():
    if not MANIFEST.exists():
        print(f"ERROR: {MANIFEST} not found. Run 'npx cap add android' first.", file=sys.stderr)
        sys.exit(1)
    text = MANIFEST.read_text()
    if "android.permission.CAMERA" in text:
        print("Manifest already patched, skipping.")
        return
    text = re.sub(r"(<application)", PERMISSIONS + r"\n\1", text, count=1)
    MANIFEST.write_text(text)
    print(f"Patched {MANIFEST}")

def find_main_activity():
    matches = list((ROOT / "android/app/src/main/java").rglob("MainActivity.java"))
    if not matches:
        print("ERROR: MainActivity.java not found.", file=sys.stderr)
        sys.exit(1)
    return matches[0]

def patch_main_activity():
    path = find_main_activity()
    package_line = next(l for l in path.read_text().splitlines() if l.startswith("package "))
    package = package_line.split()[1].rstrip(";")

    content = f"""package {package};

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import androidx.core.app.ActivityCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {{
    private static final int PERMISSION_REQUEST_CODE = 1001;

    @Override
    public void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);

        // Ask for camera + mic up front so getUserMedia() in the WebView works.
        ActivityCompat.requestPermissions(
            this,
            new String[]{{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO}},
            PERMISSION_REQUEST_CODE
        );

        // Let the WebView itself grant camera/mic access requested by script.js.
        this.bridge.getWebView().setWebChromeClient(new WebChromeClient() {{
            @Override
            public void onPermissionRequest(final PermissionRequest request) {{
                runOnUiThread(() -> request.grant(request.getResources()));
            }}
        }});
    }}
}}
"""
    path.write_text(content)
    print(f"Patched {path}")

if __name__ == "__main__":
    patch_manifest()
    patch_main_activity()
