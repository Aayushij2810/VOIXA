# Android Studio - Build & Sync Scripts

## 🚀 Quick Start

Run this **directly from Android Studio terminal**:

```bash
cd ../frontend && npm run build:sync
```

Or use the full path:
```bash
/Users/aayushijain/Work/mobile-app/frontend/scripts/build-and-sync.sh
```

## 📋 Available Scripts

### 1. Full Build & Sync (Recommended)

**From Android Studio Terminal:**
```bash
cd ../frontend && npm run build:sync
```

**What it does:**
- ✅ Builds React app
- ✅ Syncs with Capacitor
- ✅ Updates Android project
- ✅ Ready to run!

### 2. Quick Sync (Faster)

**From Android Studio Terminal:**
```bash
cd ../frontend && npm run quick:sync
```

**What it does:**
- ⚡ Just syncs (no rebuild)
- ⚡ Use when you only changed small things
- ⚡ Faster but requires existing build

### 3. Using Scripts Directly

**Option A: Full path**
```bash
/Users/aayushijain/Work/mobile-app/frontend/scripts/build-and-sync.sh
```

**Option B: Relative path (from Android Studio)**
```bash
cd ../frontend && ./scripts/build-and-sync.sh
```

## 🎯 How to Use in Android Studio

### Method 1: Android Studio Terminal (Easiest)

1. **Open Terminal in Android Studio:**
   - View → Tool Windows → Terminal
   - Or press `Alt+F12` (Windows/Linux) / `Option+F12` (Mac)

2. **Run the script:**
   ```bash
   cd ../frontend && npm run build:sync
   ```

3. **Wait for completion:**
   - You'll see "✅ Sync complete!"
   - Then click "Run" (▶️) in Android Studio

### Method 2: External Terminal Script

1. **Open your regular terminal**
2. **Navigate and run:**
   ```bash
   cd /Users/aayushijain/Work/mobile-app/frontend
   npm run build:sync
   ```
3. **Switch back to Android Studio**
4. **Click "Run" (▶️)**

### Method 3: Create Android Studio Run Configuration

1. **Run → Edit Configurations**
2. **Click "+" → Shell Script**
3. **Name:** "Build & Sync"
4. **Script path:** 
   ```
   /Users/aayushijain/Work/mobile-app/frontend/scripts/build-and-sync.sh
   ```
5. **Working directory:**
   ```
   /Users/aayushijain/Work/mobile-app/frontend
   ```
6. **Click OK**
7. **Now you can run it from Run menu!**

## 🔄 Typical Workflow

### After Making Code Changes:

1. **In Android Studio Terminal:**
   ```bash
   cd ../frontend && npm run build:sync
   ```

2. **Wait for "✅ Sync complete!"**

3. **Click "Run" (▶️) in Android Studio**

4. **App launches with your changes!**

### For Quick Iterations:

1. **Make small changes**
2. **Quick sync:**
   ```bash
   cd ../frontend && npm run quick:sync
   ```
3. **Reload app**

## 📝 Script Details

### `build-and-sync.sh`
- Full build process
- Syncs everything
- Use after major changes
- Takes ~30-60 seconds

### `quick-sync.sh`
- Just syncs (no build)
- Use for small changes
- Faster (~5-10 seconds)
- Requires existing build

## 🎨 Android Studio Terminal Tips

### Quick Navigation
```bash
# Go to frontend from android directory
cd ../frontend

# Go back to android
cd ../android

# Check current directory
pwd
```

### Run Multiple Commands
```bash
cd ../frontend && npm run build:sync && cd ../android
```

### Create Alias (Optional)

Add to `~/.zshrc` or `~/.bashrc`:
```bash
alias voixa-sync='cd /Users/aayushijain/Work/mobile-app/frontend && npm run build:sync'
```

Then just run:
```bash
voixa-sync
```

## ✅ Success Indicators

You'll know it worked when you see:
```
✅ Build complete!
✅ Sync complete!
🎉 All done! Your Android app is ready.
```

## 🐛 Troubleshooting

### Script not found
**Fix:** Make sure you're in the right directory or use full path

### Permission denied
**Fix:** 
```bash
chmod +x /Users/aayushijain/Work/mobile-app/frontend/scripts/*.sh
```

### npm not found
**Fix:** Make sure Node.js is installed and in PATH

### Build fails
**Fix:** Check for errors in the output, fix them, then try again

## 💡 Pro Tips

1. **Keep Android Studio Terminal open** - Faster access
2. **Use quick:sync for small changes** - Saves time
3. **Use build:sync for major changes** - Ensures everything is fresh
4. **Create a Run Configuration** - One-click sync from Android Studio

## 🎉 That's It!

No more switching terminals! Just run the script from Android Studio and you're done.

