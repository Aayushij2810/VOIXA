# Android Development - Auto Sync Script

## 🚀 Quick Start

After making changes to your code, run:

```bash
npm run watch:android
```

This will:
1. ✅ Watch for file changes in `src/`
2. ✅ Automatically rebuild the React app
3. ✅ Sync with Capacitor
4. ✅ Update your Android app automatically

## 📋 Setup (One-time)

### 1. Install Dependencies

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm install
```

This installs `chokidar` for file watching.

### 2. Add Android Platform (if not done)

```bash
npm run build
npx cap add android
npx cap sync android
```

## 🎯 Usage

### Option 1: Watch Mode (Recommended)

**Terminal 1:** Start the watch script
```bash
npm run watch:android
```

**Terminal 2:** Open Android Studio
```bash
npx cap open android
```

Now:
- Make changes to any file in `src/`
- The script automatically rebuilds and syncs
- Your Android app updates automatically (you may need to reload)

### Option 2: Manual Sync

After making changes:
```bash
npm run sync:android
```

This builds and syncs once.

### Option 3: Full Dev Setup

Run the dev script:
```bash
npm run dev:android
```

This:
- Builds the app
- Syncs with Capacitor
- Opens Android Studio

Then in another terminal:
```bash
npm run watch:android
```

## 📱 Live Reload (Advanced)

For true live reload (no rebuild needed):

### Step 1: Find Your Computer's IP

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

Look for something like `192.168.1.100`

### Step 2: Update capacitor.config.ts

Uncomment and update:
```typescript
server: {
  url: 'http://192.168.1.100:3000', // Your IP
  cleartext: true
}
```

### Step 3: Start Dev Server

```bash
npm start
```

### Step 4: Sync Capacitor

```bash
npx cap sync android
```

### Step 5: Run in Android Studio

Now your Android app will connect to the dev server and reload automatically!

## 🔄 Workflow

### Daily Development

1. **Start watch script:**
   ```bash
   npm run watch:android
   ```

2. **Open Android Studio:**
   ```bash
   npx cap open android
   ```

3. **Make changes** to your code

4. **Wait for sync** (watch script shows "✅ Sync complete!")

5. **Reload app** in Android Studio or on device

### After Major Changes

If you add new Capacitor plugins or make config changes:

```bash
npm run build
npx cap sync android
```

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run watch:android` | Watch for changes and auto-sync |
| `npm run sync:android` | Build and sync once |
| `npm run dev:android` | Full dev setup (build + sync + open) |
| `npm start` | Start React dev server (for live reload) |

## 🐛 Troubleshooting

### Watch script not working

**Check if chokidar is installed:**
```bash
npm install chokidar --save-dev
```

### Changes not reflecting

1. **Check if build completed:**
   - Look for "✅ Build complete!" in terminal
   - Check for errors

2. **Manually sync:**
   ```bash
   npm run sync:android
   ```

3. **Reload app in Android Studio:**
   - Stop and restart the app
   - Or use "Run" button again

### Android Studio not opening

Make sure Android platform is added:
```bash
npx cap add android
```

### Build errors

Check the error message in terminal. Common issues:
- Missing dependencies: `npm install`
- TypeScript errors: Fix the errors shown
- Import errors: Check file paths

## 💡 Tips

1. **Keep watch script running** - It's designed to run continuously
2. **Check terminal output** - Watch for build/sync completion messages
3. **Reload app after sync** - Some changes require app restart
4. **Use live reload** - For faster iteration, set up live reload (see above)

## 🎉 Success Indicators

You'll know it's working when:
- ✅ Terminal shows "✅ Build complete!"
- ✅ Terminal shows "✅ Sync complete!"
- ✅ Android app updates after changes
- ✅ No errors in terminal

Happy coding! 🚀

