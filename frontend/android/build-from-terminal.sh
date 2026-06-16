#!/bin/bash

# Script to build Android app from terminal
# This bypasses Android Studio IDE issues

cd "$(dirname "$0")"
cd ..

echo "🔨 Building React app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ React build failed!"
    exit 1
fi

echo ""
echo "📱 Syncing with Capacitor..."
npx cap sync android

if [ $? -ne 0 ]; then
    echo "❌ Capacitor sync failed!"
    exit 1
fi

echo ""
echo "🔨 Building Android APK..."
cd android
./gradlew clean assembleDebug

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build successful!"
    echo "📦 APK location: app/build/outputs/apk/debug/app-debug.apk"
    echo ""
    echo "To install on device/emulator:"
    echo "  adb install app/build/outputs/apk/debug/app-debug.apk"
else
    echo "❌ Android build failed!"
    exit 1
fi
