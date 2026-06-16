# Capacitor Setup - Quick Guide

## ✅ Good News!

Your Capacitor is **already configured**! The `capacitor.config.ts` file exists, so you can skip `npx cap init`.

## 🚀 Next Steps

### Step 1: Build the React App

First, make sure you have a production build:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build
```

This creates the `build/` directory that Capacitor needs.

### Step 2: Add iOS Platform (if testing on iOS)

```bash
npx cap add ios
```

### Step 3: Add Android Platform (if testing on Android)

```bash
npx cap add android
```

### Step 4: Sync with Capacitor

After adding platforms, sync everything:

```bash
npx cap sync
```

This command:
- Copies your `build/` files to native projects
- Updates native dependencies
- Syncs plugin configurations

### Step 5: Open in Native IDE

**For iOS:**
```bash
npx cap open ios
```

**For Android:**
```bash
npx cap open android
```

---

## 📝 Complete Workflow

Here's the full sequence:

```bash
# 1. Build React app
npm run build

# 2. Add platforms (choose one or both)
npx cap add ios        # For iOS
npx cap add android    # For Android

# 3. Sync
npx cap sync

# 4. Open in IDE
npx cap open ios       # Opens Xcode
# OR
npx cap open android   # Opens Android Studio
```

---

## 🔄 After Making Code Changes

Whenever you update your React code:

```bash
# 1. Rebuild
npm run build

# 2. Sync changes to native projects
npx cap sync

# 3. Run again from Xcode/Android Studio
```

**Note**: You can also use the shortcut:
```bash
npm run cap:sync
```
This runs `npm run build && npx cap sync` in one command.

---

## ⚠️ Common Issues

### Issue: "Cannot run init for a project using a non-JSON configuration file"
**Solution**: You already have `capacitor.config.ts` - skip `npx cap init` and go directly to adding platforms.

### Issue: "Web dir build does not exist"
**Solution**: Run `npm run build` first to create the build directory.

### Issue: Build fails
**Solution**: Make sure dependencies are installed:
```bash
npm install
npm run build
```

---

## ✅ Your Current Config

Your `capacitor.config.ts` is already set up with:
- App ID: `com.voixa.app`
- App Name: `VOIXA`
- Web Dir: `build`
- Geolocation permissions configured
- Camera permissions configured

You're all set! Just add platforms and sync.


