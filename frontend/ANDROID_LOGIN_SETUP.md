# Android Login & Registration Setup

## ✅ What's Already Implemented

Your Android app already has:

1. **Login Page** (`/login`)
   - Username and password fields
   - Default credentials: `admin` / `admin`
   - VOIXA logo
   - Link to registration

2. **Registration Page** (`/register`)
   - Username, email (optional), password fields
   - Password confirmation
   - Validation
   - Auto-login after registration

3. **Authentication Service**
   - Default login: `admin` / `admin`
   - User registration
   - Session persistence (localStorage)
   - Ready for backend integration

4. **Protected Routes**
   - Dashboard, Map, Profile require login
   - Auto-redirect to login if not authenticated

## 🚀 How It Works in Android

### First Launch
1. App opens → Checks if user is logged in
2. If not logged in → Redirects to `/login`
3. User sees login screen with VOIXA logo

### Login Flow
1. User enters `admin` / `admin`
2. Clicks "Sign In"
3. Authenticated → Redirected to `/dashboard`
4. Session saved → Stays logged in on app restart

### Registration Flow
1. User clicks "Sign up" on login page
2. Fills registration form
3. Clicks "Sign Up"
4. Auto-logged in → Redirected to `/dashboard`

## 📱 Testing in Android

### Step 1: Build and Sync

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build
npx cap sync android
```

### Step 2: Open in Android Studio

```bash
npx cap open android
```

### Step 3: Run the App

1. Click "Run" in Android Studio
2. App opens on device/emulator
3. You should see the **Login screen** first

### Step 4: Test Login

1. Enter username: `admin`
2. Enter password: `admin`
3. Click "Sign In"
4. Should navigate to Dashboard

### Step 5: Test Registration

1. Click "Sign up" on login page
2. Fill the form:
   - Username: `testuser`
   - Email: `test@example.com` (optional)
   - Password: `test123`
   - Confirm Password: `test123`
3. Click "Sign Up"
4. Should auto-login and go to Dashboard

## 🔧 If Login Screen Doesn't Show

### Clear App Data

**On Android Device/Emulator:**
1. Settings → Apps → VOIXA
2. Storage → Clear Data
3. Restart app

**Or via ADB:**
```bash
adb shell pm clear com.voixa.app
```

### Check localStorage

The app uses localStorage. If you're already logged in, clear it:

**In Android Studio Console:**
```javascript
// Run this in Chrome DevTools when debugging
localStorage.clear();
```

## 🎨 Design Features

- ✅ Clean, minimal design
- ✅ VOIXA logo at top
- ✅ Off-white background (#FAF9F6)
- ✅ Orange primary color (#FF6B35)
- ✅ Mobile-optimized inputs
- ✅ Touch-friendly buttons
- ✅ Error messages
- ✅ Loading states

## 📋 Default Credentials

**Username:** `admin`  
**Password:** `admin`

This is displayed as a hint on the login page.

## 🔄 Next Steps (Backend Integration)

When ready to connect to Django backend, update `authService.ts`:

```typescript
login(username, password) {
  // Replace with API call
  // POST /api/auth/login
  // Store JWT token
}

register(username, password, email) {
  // Replace with API call
  // POST /api/auth/register
}
```

## ✅ Verification Checklist

- [ ] Login page shows on first launch
- [ ] Can login with `admin`/`admin`
- [ ] Redirects to dashboard after login
- [ ] Registration form works
- [ ] Can logout from profile page
- [ ] Session persists on app restart
- [ ] Protected routes require login

## 🐛 Troubleshooting

### Issue: Dashboard shows instead of login
**Fix:** Clear app data (see above)

### Issue: Login button doesn't work
**Fix:** Check browser console for errors, verify routing

### Issue: Can't navigate to register
**Fix:** Make sure React Router is working, check routes in App.tsx

### Issue: Styling looks wrong
**Fix:** Make sure Tailwind CSS is built, run `npm run build`

## 📱 Mobile Optimizations

The login/register pages are already optimized for mobile:
- Full-screen layout
- Touch-friendly inputs
- Proper keyboard handling
- Responsive design
- Safe area support

Everything is ready! Just build, sync, and test in Android Studio.

