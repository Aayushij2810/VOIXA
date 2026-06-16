#!/bin/bash

# Fix Android SDK Path Issue
# This script helps resolve "Please select Android SDK" error in Android Studio

echo "🔧 Fixing Android SDK Path Issue..."
echo ""

# Get the Android SDK path
SDK_PATH="$HOME/Library/Android/sdk"
LOCAL_PROPERTIES="./local.properties"

# Check if SDK directory exists
if [ ! -d "$SDK_PATH" ]; then
    echo "❌ ERROR: Android SDK not found at: $SDK_PATH"
    echo ""
    echo "Please install Android SDK or update the path in this script."
    echo "You can install it via Android Studio:"
    echo "  Tools → SDK Manager → Android SDK"
    exit 1
fi

echo "✅ Android SDK found at: $SDK_PATH"
echo ""

# Check if local.properties exists
if [ ! -f "$LOCAL_PROPERTIES" ]; then
    echo "📝 Creating local.properties file..."
    cat > "$LOCAL_PROPERTIES" << EOF
## This file must *NOT* be checked into Version Control Systems,
# as it contains information specific to your local configuration.
#
# Location of the SDK. This is only used by Gradle.
# For customization when using a Version Control System, please read the
# header note.
sdk.dir=$SDK_PATH
EOF
    echo "✅ Created local.properties"
else
    echo "📝 Updating local.properties file..."
    # Remove old sdk.dir line if exists
    sed -i.bak '/^sdk\.dir=/d' "$LOCAL_PROPERTIES"
    # Add new sdk.dir line
    echo "sdk.dir=$SDK_PATH" >> "$LOCAL_PROPERTIES"
    rm -f "$LOCAL_PROPERTIES.bak"
    echo "✅ Updated local.properties"
fi

echo ""
echo "📋 Current local.properties content:"
cat "$LOCAL_PROPERTIES"
echo ""

# Verify SDK components
echo "🔍 Verifying SDK components..."
if [ -d "$SDK_PATH/platforms" ]; then
    PLATFORMS=$(ls -1 "$SDK_PATH/platforms" | grep -E "android-[0-9]+" | wc -l | tr -d ' ')
    echo "  ✅ Found $PLATFORMS Android platform(s)"
else
    echo "  ⚠️  Warning: platforms directory not found"
fi

if [ -d "$SDK_PATH/build-tools" ]; then
    BUILD_TOOLS=$(ls -1 "$SDK_PATH/build-tools" | wc -l | tr -d ' ')
    echo "  ✅ Found $BUILD_TOOLS build-tool version(s)"
else
    echo "  ⚠️  Warning: build-tools directory not found"
fi

echo ""
echo "✅ SDK path configuration complete!"
echo ""
echo "📱 Next steps in Android Studio:"
echo "  1. File → Sync Project with Gradle Files"
echo "  2. If still not working: File → Invalidate Caches / Restart"
echo "  3. Tools → SDK Manager → verify SDK location is set correctly"
echo ""
