#!/bin/bash

# Simple Android build script - run from frontend directory
# Usage: ./build-android.sh

set -e  # Exit on error

echo "=========================================="
echo "🔨 Building VOIXA Android App"
echo "=========================================="
echo ""

# Step 1: Build React app
echo "📦 Step 1: Building React app..."
REACT_APP_API_URL=http://10.14.140.77:8000 npm run build

if [ $? -ne 0 ]; then
    echo "❌ React build failed!"
    exit 1
fi
echo "✅ React build complete"
echo ""

# Step 2: Sync with Capacitor
echo "📱 Step 2: Syncing with Capacitor..."
npx cap sync android

if [ $? -ne 0 ]; then
    echo "❌ Capacitor sync failed!"
    exit 1
fi
echo "✅ Capacitor sync complete"
echo ""

# Step 3: Build Android APK
echo "🔨 Step 3: Building Android APK..."
cd android
./gradlew clean assembleDebug

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "✅ BUILD SUCCESSFUL!"
    echo "=========================================="
    echo ""
    echo "📦 APK location:"
    echo "   $(pwd)/app/build/outputs/apk/debug/app-debug.apk"
    echo ""
    echo "📲 To install on device/emulator:"
    echo "   ./install-apk.sh"
    echo ""
    echo "Or manually:"
    echo "   ~/Library/Android/sdk/platform-tools/adb install app/build/outputs/apk/debug/app-debug.apk"
    echo ""
    echo "Or run from Android Studio:"
    echo "   1. Open android/ folder in Android Studio"
    echo "   2. Click Run button (green play icon)"
    echo ""
else
    echo "❌ Android build failed!"
    exit 1
fi
