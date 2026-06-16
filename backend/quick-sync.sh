#!/bin/bash

# VOIXA Quick Sync Script
# Run this from ANYWHERE - just syncs (no rebuild)

# Get the script's directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check if frontend directory exists
if [ ! -d "$FRONTEND_DIR" ]; then
    echo "❌ Error: Frontend directory not found at $FRONTEND_DIR"
    exit 1
fi

echo "⚡ Quick Sync - Syncing changes..."
echo ""

# Navigate to frontend directory
cd "$FRONTEND_DIR"

# Just sync (no build)
npx cap sync android

if [ $? -eq 0 ]; then
    echo "✅ Quick sync complete!"
    echo "💡 Reload your app in Android Studio"
else
    echo "❌ Sync failed. Try running build-sync.sh instead"
    exit 1
fi

