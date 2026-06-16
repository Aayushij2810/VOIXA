# 🚀 Quick Start Guide - Get Your App Running

## Current Issues & Solutions

### Problem: Android Studio IDE Errors
**Solution:** Ignore them for now. Build from terminal instead.

### Problem: Build Not Working
**Solution:** Use the simple script below.

---

## ✅ Step-by-Step: Get App Running

### 1. Make sure backend is running
```bash
cd /Users/aayushijain/Work/mobile-app/backend
source .venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```
Keep this terminal open!

### 2. Build and install app (NEW SIMPLE WAY)
```bash
cd /Users/aayushijain/Work/mobile-app/frontend
./build-android.sh
```

This single command will:
- ✅ Build React app with correct API URL
- ✅ Sync with Capacitor
- ✅ Build Android APK
- ✅ Tell you where the APK is

### 3. Install on emulator/device
After build succeeds, run:
```bash
cd /Users/aayushijain/Work/mobile-app/frontend/android
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔧 Alternative: Use npm script (if script doesn't work)

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build:android
```

Then manually build APK:
```bash
cd android
./gradlew assembleDebug
```

---

## 🐛 Troubleshooting

### "Command not found" errors
Make sure you're in the right directory:
```bash
cd /Users/aayushijain/Work/mobile-app/frontend
pwd  # Should show: /Users/aayushijain/Work/mobile-app/frontend
```

### "Permission denied" on script
```bash
chmod +x build-android.sh
```

### Backend not connecting
1. Check backend is running: `curl http://localhost:8000/api/auth/login/`
2. Check your IP: `ifconfig | grep "inet "` (look for 10.14.140.77)
3. If IP changed, update `frontend/package.json` line 47

### Android Studio errors
**Just ignore them!** Build from terminal instead. The IDE errors don't prevent building.

---

## 📱 What Should Work Now

✅ Login page visible  
✅ Backend connection (IP: 10.14.140.77:8000)  
✅ Tap to save places  
✅ Map view with saved places  
✅ Profile page  

---

## 🆘 Still Not Working?

Run this and share the output:
```bash
cd /Users/aayushijain/Work/mobile-app/frontend
./build-android.sh 2>&1 | tee build-log.txt
```

Then share the `build-log.txt` file.
