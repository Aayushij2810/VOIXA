# VOIXA - Simple Build Scripts

## 🚀 Super Simple Usage

Run these scripts from **ANYWHERE** - Android Studio, terminal, anywhere!

### Full Build & Sync
```bash
/Users/aayushijain/Work/mobile-app/build-sync.sh
```

### Quick Sync (Faster)
```bash
/Users/aayushijain/Work/mobile-app/quick-sync.sh
```

## 📱 From Android Studio

### Method 1: Terminal (Easiest)

1. **Open Terminal in Android Studio:**
   - View → Tool Windows → Terminal
   - Or `Option+F12` (Mac)

2. **Just run:**
   ```bash
   /Users/aayushijain/Work/mobile-app/build-sync.sh
   ```

3. **Done!** Click "Run" (▶️)

### Method 2: Create Alias (Even Easier)

Add to your `~/.zshrc` or `~/.bashrc`:
```bash
alias voixa-build='/Users/aayushijain/Work/mobile-app/build-sync.sh'
alias voixa-sync='/Users/aayushijain/Work/mobile-app/quick-sync.sh'
```

Then reload:
```bash
source ~/.zshrc  # or source ~/.bashrc
```

Now just run:
```bash
voixa-build
```

### Method 3: Android Studio Run Configuration

1. **Run → Edit Configurations**
2. **Click "+" → Shell Script**
3. **Name:** "VOIXA Build & Sync"
4. **Script path:** 
   ```
   /Users/aayushijain/Work/mobile-app/build-sync.sh
   ```
5. **Click OK**

Now you can run it from the **Run menu** with one click!

## 🎯 What Each Script Does

### `build-sync.sh`
- ✅ Builds React app
- ✅ Syncs with Capacitor
- ✅ Updates Android project
- ⏱️ Takes ~30-60 seconds

### `quick-sync.sh`
- ⚡ Just syncs (no rebuild)
- ⚡ Faster (~5-10 seconds)
- ⚡ Use for small changes

## 💡 Pro Tips

1. **Use `build-sync.sh` after major changes**
2. **Use `quick-sync.sh` for quick iterations**
3. **Create the alias** - makes it super fast
4. **Use Run Configuration** - one-click from Android Studio

## ✅ That's It!

No more `cd` commands! Just run the script from anywhere!

