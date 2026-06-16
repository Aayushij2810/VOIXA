# Google Maps Setup Guide

## 🔑 Get Google Maps API Key

1. **Go to Google Cloud Console:**
   https://console.cloud.google.com/google/maps-apis

2. **Create a new project** (or select existing)

3. **Enable Maps JavaScript API:**
   - Go to "APIs & Services" → "Library"
   - Search for "Maps JavaScript API"
   - Click "Enable"

4. **Create API Key:**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "API Key"
   - Copy your API key

5. **Restrict API Key (Recommended):**
   - Click on your API key
   - Under "Application restrictions", select "HTTP referrers"
   - Add your domains:
     - `localhost:3000/*` (for development)
     - `localhost:8100/*` (for Capacitor)
     - Your production domain

## 📝 Add API Key to Project

Create a `.env` file in the `frontend` directory:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
touch .env
```

Add your API key:

```
REACT_APP_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

## ✅ Verify Setup

1. **Restart dev server** (if running):
   ```bash
   npm start
   ```

2. **Build and test:**
   ```bash
   npm run build:android
   ```

3. **Check map loads** in your app

## 🎨 Map Features

- ✅ Real Google Maps with streets and landmarks
- ✅ Custom VOIXA markers (orange circles)
- ✅ Centers on user location
- ✅ Shows only your saved places
- ✅ No POI clutter (business labels hidden)
- ✅ Tap marker to see place details
- ✅ Empty state overlay when no places

## 🐛 Troubleshooting

### Map not loading
- Check API key is in `.env` file
- Verify API key is correct
- Check API key restrictions allow your domain
- Make sure Maps JavaScript API is enabled

### "Error loading map"
- Check browser console for errors
- Verify API key has correct permissions
- Check network tab for API calls

### Markers not showing
- Make sure you have saved places
- Check places have valid coordinates
- Verify markers are rendering (check console)

## 💰 Pricing

Google Maps has a free tier:
- $200 free credit per month
- Covers ~28,000 map loads
- Perfect for MVP/pilot

See: https://developers.google.com/maps/billing-and-pricing/pricing




