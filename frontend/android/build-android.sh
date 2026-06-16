#!/bin/bash

# VOIXA Build Android Script
# Run this from the android folder - it automatically goes to frontend and builds

echo "🚀 VOIXA - Building for Android..."
echo ""

# Get the script's directory (android folder)
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# Go up one level to frontend
FRONTEND_DIR="$(dirname "$SCRIPT_DIR")"

echo "📁 Navigating to: $FRONTEND_DIR"
cd "$FRONTEND_DIR"

# Run the npm script
npm run build:android

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 All done! Your Android app is ready."
    echo "💡 Next steps:"
    echo "   1. In Android Studio, click 'Run' (▶️) to launch the app"
    echo "   2. Or use 'Sync Project with Gradle Files' if needed"
else
    echo ""
    echo "❌ Build failed! Please check errors above."
    exit 1
fi

