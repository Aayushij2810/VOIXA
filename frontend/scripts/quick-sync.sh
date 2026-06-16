#!/bin/bash

# Quick Sync Script - Faster version (assumes build already exists)
# Use this if you just made small changes and want to sync quickly

echo "⚡ Quick Sync - Syncing changes..."
echo ""

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$(dirname "$SCRIPT_DIR")"
cd "$FRONTEND_DIR"

# Just sync (no build)
npx cap sync android

if [ $? -eq 0 ]; then
    echo "✅ Quick sync complete!"
    echo "💡 Reload your app in Android Studio"
else
    echo "❌ Sync failed. Try running build-and-sync.sh instead"
    exit 1
fi

