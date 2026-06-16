# 📱 Installing the App on Android

## Quick Install (Recommended)

After building, simply run:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
./install-apk.sh
```

This script will:
- ✅ Check if adb is available
- ✅ Check if APK exists
- ✅ Check if device/emulator is connected
- ✅ Install the app automatically

## Manual Install

If the script doesn't work, use the full path to adb:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
~/Library/Android/sdk/platform-tools/adb install android/app/build/outputs/apk/debug/app-debug.apk
```

## Using Android Studio

1. Open Android Studio
2. Open the `frontend/android` folder
3. Wait for Gradle sync to complete
4. Click the **Run** button (green play icon) in the toolbar
5. Select your emulator/device from the list

## Troubleshooting

### "No devices found"
- Make sure your emulator is running
- Or connect a physical device via USB
- Enable USB debugging on physical devices

### "adb: command not found"
- Use the full path: `~/Library/Android/sdk/platform-tools/adb`
- Or add to PATH (see below)

### Add adb to PATH (Optional)

Add this to your `~/.zshrc`:

```bash
export PATH="$HOME/Library/Android/sdk/platform-tools:$PATH"
```

Then reload:
```bash
source ~/.zshrc
```

Now you can use `adb` directly!
