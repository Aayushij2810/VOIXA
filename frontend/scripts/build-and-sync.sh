#!/bin/bash

# Build and Sync Script for Android Studio
# Run this from Android Studio terminal or any terminal

echo "🚀 VOIXA - Building and Syncing..."
echo ""

# Get the script directory and navigate to frontend
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$(dirname "$SCRIPT_DIR")"
cd "$FRONTEND_DIR"

echo "📁 Working directory: $FRONTEND_DIR"
echo ""

# Step 1: Build React app
echo "📦 Step 1/3: Building React app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed! Please fix errors and try again."
    exit 1
fi

echo "✅ Build complete!"
echo ""

# Step 2: Sync with Capacitor
echo "🔄 Step 2/3: Syncing with Capacitor..."
npx cap sync android

if [ $? -ne 0 ]; then
    echo "❌ Sync failed! Please check errors."
    exit 1
fi

echo "✅ Sync complete!"
echo ""

# Step 3: Summary
echo "🎉 All done! Your Android app is ready."
echo ""
echo "💡 Next steps:"
echo "   1. In Android Studio, click 'Run' (▶️) to launch the app"
echo "   2. Or use 'Sync Project with Gradle Files' if needed"
echo ""

