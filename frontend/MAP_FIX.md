# Fix Map API Key Issue

## Quick Fix

1. **Open your `.env` file:**
   ```bash
   cd /Users/aayushijain/Work/mobile-app/frontend
   nano .env
   # or use any text editor
   ```

2. **Add this line (replace with your actual API key):**
   ```
   REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyYourActualKeyHere
   ```

3. **Save the file**

4. **Rebuild:**
   ```bash
   npm run build:android
   ```

## Get API Key (if you don't have one)

1. Go to: https://console.cloud.google.com/google/maps-apis
2. Create project or select existing
3. Enable "Maps JavaScript API"
4. Go to "Credentials" → Create API Key
5. Copy the key
6. Add to `.env` file

## Test Without API Key (Temporary)

If you want to test other features without the map, the app will still work - just the map screen will show the error message. All other features (Dashboard tap, login, etc.) work fine.




