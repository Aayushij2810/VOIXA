#!/bin/bash

# VOIXA Build Android Script
# Run this from ANYWHERE - it will find the frontend directory and run npm run build:android

# Get the script's directory (where this script is located)
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check if frontend directory exists
if [ ! -d "$FRONTEND_DIR" ]; then
    echo "❌ Error: Frontend directory not found at $FRONTEND_DIR"
    exit 1
fi

echo "🚀 VOIXA - Building for Android..."
echo "📁 Frontend directory: $FRONTEND_DIR"
echo ""

# Navigate to frontend directory and run npm script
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

