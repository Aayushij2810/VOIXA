# Quick Setup Guide for VOIXA

## ✅ What's Been Created

Your React + Capacitor project is fully set up with:

- ✅ React 18 + TypeScript configuration
- ✅ Capacitor 6 configuration
- ✅ Tailwind CSS with VOIXA color scheme (off-white & orange)
- ✅ Dashboard page with one-tap capture
- ✅ Map View page (placeholder)
- ✅ Profile page
- ✅ Location service (GPS)
- ✅ Camera service (ready to use)
- ✅ Bottom navigation component
- ✅ Routing setup

## 🚀 Next Steps

### 1. Install Dependencies

```bash
cd frontend
npm install
```

**If you get permission errors**, try:
```bash
sudo npm install
```

Or fix npm permissions:
```bash
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) ~/.nvm
```

### 2. Initialize Capacitor

```bash
npx cap init
```

**When prompted:**
- App name: `VOIXA`
- App ID: `com.voixa.app` (or your domain)
- Web dir: `build`

### 3. Build and Add Platforms

```bash
# Build React app
npm run build

# Add iOS platform
npx cap add ios

# Add Android platform  
npx cap add android

# Sync everything
npx cap sync
```

### 4. Run on Device

**iOS:**
```bash
npm run build
npx cap sync
npx cap open ios
```

**Android:**
```bash
npm run build
npx cap sync
npx cap open android
```

## 📱 Testing the App

1. **Start dev server:**
   ```bash
   npm start
   ```
   Opens at `http://localhost:3000`

2. **Test Dashboard:**
   - Click the orange TAP button
   - It will request location permission
   - Place data will be logged to console

3. **Enable Photo Capture:**
   - Open `src/pages/Dashboard.tsx`
   - Uncomment lines 22-24 to enable camera

## 🎨 Design System

Colors are defined in:
- `tailwind.config.js` - Tailwind theme
- `src/index.css` - CSS variables

**VOIXA Colors:**
- Off-white: `#FAF9F6`
- Primary Orange: `#FF6B35`
- Medium Gray: `#8B8B8B`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Dashboard.tsx    # Main screen - one tap capture
│   │   ├── MapView.tsx       # Private map (placeholder)
│   │   └── Profile.tsx       # User profile
│   ├── components/
│   │   └── BottomNav.tsx     # Bottom navigation
│   ├── services/
│   │   ├── locationService.ts # GPS utilities
│   │   └── cameraService.ts   # Camera utilities
│   ├── types/
│   │   └── place.ts          # TypeScript types
│   ├── App.tsx               # Main app with routing
│   └── index.tsx             # Entry point
├── public/
│   └── index.html
├── capacitor.config.ts       # Capacitor config
├── package.json
└── tailwind.config.js
```

## 🔧 Common Commands

```bash
# Development
npm start                    # Start dev server
npm run build               # Build for production

# Capacitor
npm run cap:sync            # Build + sync with native
npm run cap:open:ios        # Open in Xcode
npm run cap:open:android    # Open in Android Studio
```

## 🐛 Troubleshooting

### npm permission errors
```bash
sudo chown -R $(whoami) ~/.npm
```

### Capacitor sync fails
```bash
rm -rf ios android
npm run build
npx cap add ios
npx cap add android
npx cap sync
```

### Build errors
```bash
rm -rf node_modules build
npm install
npm run build
```

## 📝 Next Features to Build

1. **Backend Integration**
   - Connect to Django API
   - Save places to database
   - Fetch user's saved places

2. **Map Integration**
   - Add Mapbox or Google Maps
   - Display saved places on map
   - Private by default

3. **Photo Upload**
   - Upload photos to backend
   - Display photos in place details

4. **Social Features**
   - Follow/unfollow users
   - Share places with followers
   - View places from followed users

## 🎯 VOIXA Philosophy

Remember:
- ✅ One tap to save
- ✅ Private by default
- ✅ No ratings/reviews
- ✅ Minimal UI
- ✅ Zero friction


