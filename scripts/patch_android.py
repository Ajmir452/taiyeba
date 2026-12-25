#!/usr/bin/env python3
"""
Adds camera, microphone and location permissions to AndroidManifest.xml.
Capacitor's own WebView client handles the runtime permission prompts.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "android/app/src/main/AndroidManifest.xml"

PERMISSIONS = """    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
    <queries>
        <intent><action android:name="android.speech.RecognitionService" /></intent>
        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
    </queries>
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

if __name__ == "__main__":
    patch_manifest()
