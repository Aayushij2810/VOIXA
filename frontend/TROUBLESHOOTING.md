# Troubleshooting: Login Page Not Showing

## Quick Fixes

### 1. Clear Browser Cache & localStorage

The app might be using old cached data. Clear it:

**In Browser Console (F12):**
```javascript
localStorage.clear();
location.reload();
```

Or manually:
1. Open DevTools (F12)
2. Go to Application tab
3. Click "Clear storage" or delete `voixa_auth` and `voixa_user`
4. Refresh the page

### 2. Restart the Dev Server

Stop the server (Ctrl+C) and restart:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm start
```

### 3. Check the URL

Make sure you're accessing:
- `http://localhost:3000/login` - Should show login page
- `http://localhost:3000/` - Should redirect to login if not authenticated

### 4. Check Browser Console

Open DevTools (F12) and check for errors:
- Red errors in Console tab
- Network tab for failed requests

### 5. Hard Refresh

- **Chrome/Edge:** Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- **Firefox:** Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- **Safari:** Cmd+Option+R

## Common Issues

### Issue: Still seeing Dashboard
**Cause:** You might be logged in from before
**Fix:** Clear localStorage (see #1 above)

### Issue: Blank page
**Cause:** JavaScript error
**Fix:** Check browser console for errors

### Issue: 404 or wrong route
**Cause:** React Router not working
**Fix:** Make sure you're using `http://localhost:3000` not a different port

### Issue: "Cannot find module" error
**Cause:** Files not saved or imports wrong
**Fix:** Check that all files exist and restart dev server

## Verify Files Exist

Run these commands:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend

# Check files exist
ls src/pages/Login.tsx
ls src/pages/Register.tsx
ls src/services/authService.ts
ls src/components/ProtectedRoute.tsx
```

## Test Direct Access

Try accessing these URLs directly:

1. `http://localhost:3000/login` - Should show login form
2. `http://localhost:3000/register` - Should show registration form
3. `http://localhost:3000/dashboard` - Should redirect to login if not authenticated

## Still Not Working?

1. Check browser console for errors
2. Verify all imports are correct
3. Make sure dev server is running
4. Try a different browser
5. Clear all browser data

