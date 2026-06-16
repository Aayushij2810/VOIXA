# Fixing Android Studio IDE Errors

## Quick Fixes for IDE Error

The `IllegalStateException: This method is forbidden on EDT` error is typically harmless but annoying. Try these steps:

### 1. Invalidate Caches and Restart
1. In Android Studio: **File → Invalidate Caches...**
2. Check all options
3. Click **Invalidate and Restart**

### 2. Sync Gradle
1. **File → Sync Project with Gradle Files**
2. Wait for sync to complete

### 3. Clean and Rebuild
1. **Build → Clean Project**
2. **Build → Rebuild Project**

### 4. Check Java/JDK Configuration
1. **File → Project Structure → SDK Location**
2. Ensure JDK path is correct (usually `/Applications/Android Studio.app/Contents/jbr` or similar)
3. **File → Settings → Build, Execution, Deployment → Build Tools → Gradle**
4. Ensure "Gradle JDK" is set correctly

### 5. Update Gradle Wrapper (if needed)
Run from terminal:
```bash
cd frontend/android
./gradlew wrapper --gradle-version=8.2
```

## Fixing Installation Failures

If you see "Installation failed" errors:

### 1. Check Android SDK
1. **Tools → SDK Manager**
2. Ensure these are installed:
   - Android SDK Platform 34
   - Android SDK Build-Tools
   - Android Emulator
   - Google Play services

### 2. Check Emulator
1. **Tools → Device Manager**
2. Ensure emulator is running and healthy
3. Try creating a new emulator if issues persist

### 3. Check ADB
Run from terminal:
```bash
adb devices
```
Should show your emulator/device

### 4. Rebuild from Command Line
```bash
cd frontend
npm run build:android
cd android
./gradlew clean
./gradlew assembleDebug
```

### 5. Install APK Manually
If build succeeds but installation fails:
```bash
cd frontend/android/app/build/outputs/apk/debug
adb install app-debug.apk
```
