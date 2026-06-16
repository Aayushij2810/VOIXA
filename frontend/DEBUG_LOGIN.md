# Debug: Login Page Not Showing in Android

## ✅ What I Fixed

Updated `App.tsx` to properly check authentication before redirecting. Now:
- If **not authenticated** → Redirects to `/login`
- If **authenticated** → Redirects to `/dashboard`

## 🔍 Troubleshooting Steps

### Step 1: Clear App Data

The app might have old localStorage data. Clear it:

**Option A: Android Studio**
1. Run → Edit Configurations
2. Check "Clear app data before launch"
3. Run the app

**Option B: ADB Command**
```bash
adb shell pm clear com.voixa.app
```

**Option C: Manually in App**
- Settings → Apps → VOIXA → Clear Data

### Step 2: Rebuild and Sync

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build:android
```

### Step 3: Check Browser Console (if using WebView debugging)

1. Connect device/emulator
2. Chrome → `chrome://inspect`
3. Inspect your app
4. Check Console for errors

### Step 4: Verify Routes

The login page should be accessible at:
- `/login` - Login page
- `/register` - Registration page
- `/` - Should redirect to `/login` if not authenticated

## 🐛 Common Issues

### Issue: Still seeing Dashboard
**Cause:** localStorage has auth data
**Fix:** Clear app data (Step 1)

### Issue: Blank screen
**Cause:** JavaScript error
**Fix:** Check browser console for errors

### Issue: Routing not working
**Cause:** React Router issue
**Fix:** Make sure you're using the latest build

## ✅ Verification

After clearing data and rebuilding:

1. **App should show login page first**
2. **Login with:** `admin` / `admin`
3. **Should redirect to dashboard**
4. **Logout from profile**
5. **Should redirect back to login**

## 📱 Testing Checklist

- [ ] Login page shows on first launch
- [ ] Can login with admin/admin
- [ ] Redirects to dashboard after login
- [ ] Can logout
- [ ] Redirects to login after logout
- [ ] Protected routes require login

Try clearing app data first - that's usually the issue!

