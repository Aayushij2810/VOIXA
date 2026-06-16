# Fix "Please select Android SDK" Error

## 🎯 Quick Fix

Run this script from the `android` directory:

```bash
cd /Users/dibyarajghosh/Desktop/Personal/mobile-app/frontend/android
chmod +x fix-sdk-path.sh
./fix-sdk-path.sh
```

Then in Android Studio:
1. **File → Sync Project with Gradle Files** (or click the sync icon)
2. If still not working: **File → Invalidate Caches / Restart**

---

## 🔍 Manual Fix Steps

### Step 1: Verify local.properties

The file should be at: `frontend/android/local.properties`

It should contain:
```properties
sdk.dir=/Users/dibyarajghosh/Library/Android/sdk
```

**Important:** Use forward slashes (`/`) even on macOS/Windows.

### Step 2: Sync Gradle in Android Studio

1. Open Android Studio
2. Open the project: `frontend/android`
3. Click **File → Sync Project with Gradle Files**
   - Or click the "Sync Now" banner if it appears
   - Or click the Gradle sync icon (🔄) in the toolbar

### Step 3: Invalidate Caches (if Step 2 doesn't work)

1. **File → Invalidate Caches...**
2. Check all boxes:
   - ✅ Clear file system cache and Local History
   - ✅ Clear downloaded shared indexes
3. Click **Invalidate and Restart**
4. Wait for Android Studio to restart

### Step 4: Configure SDK in Android Studio Settings

1. **Tools → SDK Manager** (or **Android Studio → Settings → Appearance & Behavior → System Settings → Android SDK**)
2. Check that **Android SDK Location** is set to:
   ```
   /Users/dibyarajghosh/Library/Android/sdk
   ```
3. If it's different, click **Edit** and set it to the correct path
4. Click **Apply** and **OK**

### Step 5: Verify SDK Components

In SDK Manager, make sure you have:
- ✅ **Android SDK Platform** (API 34 or higher)
- ✅ **Android SDK Build-Tools**
- ✅ **Android SDK Platform-Tools**
- ✅ **Android SDK Command-line Tools**

If any are missing, check the boxes and click **Apply** to install.

---

## 🐛 Common Issues & Solutions

### Issue: "SDK location not found"

**Solution:**
1. Verify the SDK path exists:
   ```bash
   ls -la ~/Library/Android/sdk
   ```
2. If it doesn't exist, install Android SDK via Android Studio:
   - **Tools → SDK Manager**
   - Set SDK location
   - Install required components

### Issue: "Gradle sync failed"

**Solution:**
1. Check internet connection (Gradle needs to download dependencies)
2. Try: **File → Invalidate Caches / Restart**
3. Check Gradle wrapper version in `gradle/wrapper/gradle-wrapper.properties`
4. Try: **File → Settings → Build, Execution, Deployment → Gradle**
   - Select "Use Gradle from: 'gradle-wrapper.properties' file"

### Issue: "SDK path has spaces or special characters"

**Solution:**
- The SDK path should NOT have spaces
- If your username has spaces, you might need to use a different SDK location
- Or use quotes in local.properties (though this is not recommended)

### Issue: "Still not working after all steps"

**Solution:**
1. Close Android Studio completely
2. Delete `.idea` folder in `frontend/android`:
   ```bash
   cd /Users/dibyarajghosh/Desktop/Personal/mobile-app/frontend/android
   rm -rf .idea
   ```
3. Reopen Android Studio
4. Open the project again
5. Let Android Studio recreate the `.idea` folder

---

## ✅ Verification

After fixing, you should be able to:
- ✅ See the project structure in Android Studio
- ✅ Build the project without SDK errors
- ✅ Run the app on an emulator or device

To verify, try building:
```bash
cd /Users/dibyarajghosh/Desktop/Personal/mobile-app/frontend/android
./gradlew assembleDebug
```

If this works, the SDK is configured correctly!

---

## 📱 Alternative: Build from Terminal

If Android Studio still has issues, you can build from the terminal:

```bash
cd /Users/dibyarajghosh/Desktop/Personal/mobile-app/frontend
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

This will create an APK at:
```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

You can install it with:
```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔗 Related Files

- `local.properties` - SDK path configuration
- `build.gradle` - Project build configuration
- `variables.gradle` - SDK version settings
- `.idea/` - Android Studio project settings (can be regenerated)
