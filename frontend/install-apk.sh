#!/bin/bash

# Script to install APK on Android device/emulator
# Uses full path to adb if not in PATH

ADB_PATH="$HOME/Library/Android/sdk/platform-tools/adb"
APK_PATH="android/app/build/outputs/apk/debug/app-debug.apk"

# Check if adb exists at default location
if [ ! -f "$ADB_PATH" ]; then
    echo "❌ ADB not found at: $ADB_PATH"
    echo ""
    echo "Please either:"
    echo "  1. Add Android SDK platform-tools to your PATH"
    echo "  2. Or use Android Studio to install the app"
    exit 1
fi

# Check if APK exists
if [ ! -f "$APK_PATH" ]; then
    echo "❌ APK not found at: $APK_PATH"
    echo ""
    echo "Please build the app first:"
    echo "  ./build-android.sh"
    exit 1
fi

# Check if device is connected
echo "📱 Checking for connected devices..."
DEVICES=$("$ADB_PATH" devices | grep -v "List" | grep "device$" | wc -l | tr -d ' ')

if [ "$DEVICES" -eq 0 ]; then
    echo "❌ No Android device/emulator found!"
    echo ""
    echo "Please:"
    echo "  1. Start an Android emulator, OR"
    echo "  2. Connect a physical device via USB"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "✅ Found $DEVICES device(s)"

# Wait for device to be fully booted
echo "⏳ Waiting for device to be ready..."
"$ADB_PATH" wait-for-device > /dev/null 2>&1

# Check if device is fully booted
BOOT_COMPLETED=$("$ADB_PATH" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')
if [ "$BOOT_COMPLETED" != "1" ]; then
    echo "⏳ Device is still booting, waiting..."
    while [ "$BOOT_COMPLETED" != "1" ]; do
        sleep 2
        BOOT_COMPLETED=$("$ADB_PATH" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')
    done
fi

echo "✅ Device is ready!"
echo ""
echo "📦 Installing APK..."
"$ADB_PATH" install -r "$APK_PATH"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ App installed successfully!"
    echo ""
    echo "The app should now appear on your device/emulator."
else
    echo ""
    echo "❌ Installation failed!"
    exit 1
fi
