#!/bin/bash

# Development script for Android with live reload
# This script:
# 1. Starts the React dev server
# 2. Builds and syncs with Capacitor
# 3. Opens Android Studio
# 4. Sets up live reload

echo "🚀 Starting VOIXA Android Development Mode"
echo ""

cd "$(dirname "$0")/.."

# Check if Android platform exists
if [ ! -d "android" ]; then
    echo "❌ Android platform not found. Adding it..."
    npx cap add android
fi

# Build and sync initially
echo "📦 Building React app..."
npm run build

echo "🔄 Syncing with Capacitor..."
npx cap sync android

echo "✅ Initial sync complete!"
echo ""
echo "📱 Opening Android Studio..."
npx cap open android

echo ""
echo "💡 To enable live reload:"
echo "   1. Run your app in Android Studio"
echo "   2. In another terminal, run: npm run watch:android"
echo "   3. Changes will automatically sync to your app"
echo ""

