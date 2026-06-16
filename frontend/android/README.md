# Android Folder - Build Script

## 🚀 Quick Build

Run this from the `android` folder:

```bash
./build-android.sh
```

Or:

```bash
npm run build:android
```

Both commands will:
- ✅ Automatically navigate to the `frontend` folder
- ✅ Build React app
- ✅ Sync with Capacitor
- ✅ Update Android project

## 📝 Usage

### From Android Studio Terminal:

1. **Open Terminal in Android Studio**
2. **You're already in the `android` folder**
3. **Just run:**
   ```bash
   ./build-android.sh
   ```

That's it! No need to `cd` anywhere.

## ✅ What It Does

The script automatically:
1. Detects it's in the `android` folder
2. Goes up one level to `frontend`
3. Runs `npm run build:android`
4. Syncs everything back to `android`

## 💡 Pro Tip

You can also create an alias in Android Studio:
- Run → Edit Configurations
- Add External Tool
- Program: `/Users/aayushijain/Work/mobile-app/frontend/android/build-android.sh`
- Working directory: `$ProjectFileDir$`

Then you can run it with one click!

