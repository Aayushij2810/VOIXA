# VOIXA Testing Guide

## 🚀 Quick Start Testing

### Option 1: Test in Browser (Fastest - Recommended First)

This is the quickest way to test the app UI and functionality:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm start
```

This will:
- Start the development server
- Open `http://localhost:3000` in your browser
- Enable hot-reload (changes update automatically)

**Note**: Some features won't work in browser:
- ❌ GPS location (will need to use browser's geolocation API)
- ❌ Camera (will need browser permissions)
- ✅ UI/UX can be fully tested
- ✅ Navigation works
- ✅ Styling and layout

---

### Option 2: Test on iOS Device/Simulator

#### Prerequisites
- macOS with Xcode installed
- iOS Simulator or physical iPhone

#### Steps

1. **Build the React app:**
   ```bash
   cd /Users/aayushijain/Work/mobile-app/frontend
   npm run build
   ```

2. **Initialize Capacitor (if not done):**
   ```bash
   npx cap init
   ```
   - App name: `VOIXA`
   - App ID: `com.voixa.app`
   - Web dir: `build`

3. **Add iOS platform:**
   ```bash
   npx cap add ios
   ```

4. **Sync with Capacitor:**
   ```bash
   npx cap sync
   ```

5. **Open in Xcode:**
   ```bash
   npx cap open ios
   ```

6. **In Xcode:**
   - Select a simulator or connected device
   - Click the "Play" button (▶️) to run
   - The app will launch on the simulator/device

#### Testing on iOS
- ✅ Full GPS location support
- ✅ Camera works
- ✅ Native feel
- ✅ All Capacitor plugins work

---

### Option 3: Test on Android Device/Emulator

#### Prerequisites
- Android Studio installed
- Android Emulator or physical Android device

#### Steps

1. **Build the React app:**
   ```bash
   cd /Users/aayushijain/Work/mobile-app/frontend
   npm run build
   ```

2. **Initialize Capacitor (if not done):**
   ```bash
   npx cap init
   ```
   - App name: `VOIXA`
   - App ID: `com.voixa.app`
   - Web dir: `build`

3. **Add Android platform:**
   ```bash
   npx cap add android
   ```

4. **Sync with Capacitor:**
   ```bash
   npx cap sync
   ```

5. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```

6. **In Android Studio:**
   - Select an emulator or connected device
   - Click the "Run" button (▶️) to launch
   - The app will install and run on the device/emulator

#### Testing on Android
- ✅ Full GPS location support
- ✅ Camera works
- ✅ Native feel
- ✅ All Capacitor plugins work

---

## 📋 Testing Checklist

### Dashboard (Main Screen)
- [ ] **One-tap capture button is visible**
  - Large orange circular button
  - "TAP" text in center
  - Pulsing animation around it

- [ ] **Button interaction**
  - Button responds to tap/click
  - Shows loading state ("...") when capturing
  - Returns to normal after capture

- [ ] **Location capture**
  - Requests location permission (on device)
  - Captures GPS coordinates
  - Shows "Place saved!" message after success
  - Logs place data to console

- [ ] **Error handling**
  - Shows error if location permission denied
  - Handles GPS errors gracefully

### Navigation
- [ ] **Bottom navigation works**
  - Home button navigates to Dashboard
  - Map button navigates to Map View
  - Profile button navigates to Profile
  - Active page is highlighted in orange

### Map View
- [ ] **Map screen displays**
  - Shows "My Places" header
  - Placeholder for map (currently shows text)
  - Bottom navigation visible

### Profile
- [ ] **Profile screen displays**
  - Profile photo placeholder
  - Name and bio fields
  - Stats (Saved Places, Followers, Following)
  - Edit Profile and Settings buttons
  - Bottom navigation visible

### Design & UI
- [ ] **Color scheme**
  - Off-white background (#FAF9F6)
  - Orange primary color (#FF6B35)
  - Gray text for secondary elements

- [ ] **Responsiveness**
  - Layout looks good on mobile sizes
  - Buttons are easily tappable
  - Text is readable

- [ ] **Animations**
  - Pulsing animation on Dashboard button
  - Smooth transitions between screens
  - Button press feedback

---

## 🔍 Testing Location Feature

### In Browser (Chrome/Safari)
1. Open DevTools (F12)
2. Go to Console tab
3. Click the TAP button
4. Browser will ask for location permission
5. Allow location access
6. Check console for location data

### On Device
1. Tap the TAP button
2. App will request location permission (first time)
3. Allow "While Using App" or "Always"
4. Location should be captured
5. Check console/logs for coordinates

---

## 🐛 Common Issues & Solutions

### Issue: "react-scripts: command not found"
**Solution**: Run `npm install` again

### Issue: Build fails
**Solution**: 
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Capacitor sync fails
**Solution**:
```bash
npm run build
npx cap sync
```

### Issue: Location not working in browser
**Solution**: 
- Use HTTPS (or localhost)
- Allow location permission in browser
- Check browser console for errors

### Issue: iOS build fails in Xcode
**Solution**:
- Make sure Xcode is updated
- Check that iOS platform is added: `npx cap add ios`
- Sync again: `npx cap sync`

### Issue: Android build fails
**Solution**:
- Make sure Android Studio is updated
- Check that Android platform is added: `npx cap add android`
- Sync again: `npx cap sync`

---

## 🎯 Recommended Testing Flow

1. **Start with Browser** (5 min)
   - Test UI and navigation
   - Verify styling
   - Check basic interactions

2. **Test on iOS Simulator** (10 min)
   - Test location capture
   - Test navigation
   - Verify native feel

3. **Test on Android Emulator** (10 min)
   - Test location capture
   - Test navigation
   - Verify native feel

4. **Test on Physical Device** (15 min)
   - Real GPS accuracy
   - Camera functionality
   - Performance testing

---

## 📱 Quick Commands Reference

```bash
# Development server (browser testing)
npm start

# Build for production
npm run build

# Sync with Capacitor
npm run cap:sync

# Open iOS in Xcode
npm run cap:open:ios

# Open Android in Android Studio
npm run cap:open:android
```

---

## ✅ Success Criteria

Your app is working correctly if:
- ✅ Dashboard loads with orange TAP button
- ✅ Tapping button captures location (on device)
- ✅ Navigation between screens works
- ✅ Bottom nav highlights active page
- ✅ No console errors
- ✅ UI looks clean and minimal (VOIXA style)
- ✅ "Place saved!" message appears after capture

---

## 🚨 What to Report

If you find issues, note:
1. **Where**: Browser, iOS, or Android
2. **What**: What you were trying to do
3. **Error**: Any error messages
4. **Steps**: How to reproduce

Happy testing! 🎉


