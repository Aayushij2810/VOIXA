#!/bin/bash

# VOIXA Build & Sync Script
# Run this from ANYWHERE - it will find the frontend directory automatically

# Get the script's directory (where this script is located)
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check if frontend directory exists
if [ ! -d "$FRONTEND_DIR" ]; then
    echo "❌ Error: Frontend directory not found at $FRONTEND_DIR"
    exit 1
fi

echo "🚀 VOIXA - Building and Syncing..."
echo "📁 Frontend directory: $FRONTEND_DIR"
echo ""

# Navigate to frontend directory
cd "$FRONTEND_DIR"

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

