# Simple Build Command

## 🚀 Just Run This:

```bash
npm run build:android
```

That's it! The script handles everything:
- ✅ Builds React app
- ✅ Syncs with Capacitor
- ✅ Updates Android project

## 📱 From Android Studio

### Option 1: Terminal in Android Studio

1. **Open Terminal:**
   - View → Tool Windows → Terminal
   - Or `Option+F12`

2. **Run:**
   ```bash
   cd ../frontend && npm run build:android
   ```

### Option 2: Standalone Script (No cd needed)

Run from anywhere:
```bash
/Users/aayushijain/Work/mobile-app/build-android.sh
```

### Option 3: Create Alias

Add to `~/.zshrc`:
```bash
alias voixa='cd /Users/aayushijain/Work/mobile-app/frontend && npm run build:android'
```

Then just run:
```bash
voixa
```

## ✅ That's It!

Just `npm run build:android` and you're done!

