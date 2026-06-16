# Fix Google Maps InvalidKeyMapError

## Error
```
Google Maps JavaScript API error: InvalidKeyMapError
```

## Common Causes

1. **API Key is incorrect or doesn't exist**
2. **Maps JavaScript API is not enabled**
3. **API Key has restrictions blocking your app**
4. **API Key is for a different project**

## Step-by-Step Fix

### 1. Verify Your API Key

1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Find your API key in the list
3. Click on it to view details
4. **Copy the full key** (should start with `AIza...`)

### 2. Check API Key Format

Your API key should:
- Start with `AIza` (capital A, capital I, lowercase za)
- Be about 39 characters long
- Example: `AIzaSyBy9iOARH2cR7Idx0ZTvr57s5kALzUiF18`

### 3. Enable Maps JavaScript API

1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Search for "Maps JavaScript API"
3. Click on it
4. Click **"Enable"** button (if not already enabled)

### 4. Check API Key Restrictions

1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your API key
3. Under **"Application restrictions"**:
   - For development/testing: Select **"None"**
   - OR add your domains:
     - `localhost`
     - `10.0.2.2` (Android emulator)
     - Your production domain
4. Under **"API restrictions"**:
   - Select **"Restrict key"**
   - Check **"Maps JavaScript API"**
   - Click **"Save"**

### 5. Update Your .env File

1. Open `frontend/.env`
2. Update the API key:
   ```
   REACT_APP_GOOGLE_MAPS_API_KEY=AIza...your_actual_key_here
   ```
3. Make sure there are no extra spaces or quotes

### 6. Rebuild Your App

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build:android
```

### 7. Test the API Key

You can test if your API key works by visiting this URL in a browser:
```
https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY
```

If it works, you'll see JavaScript code. If not, you'll see an error.

## Quick Checklist

- [ ] API key starts with `AIza`
- [ ] Maps JavaScript API is enabled
- [ ] API key restrictions allow your domain (or set to "None" for testing)
- [ ] API key has "Maps JavaScript API" in API restrictions
- [ ] `.env` file has the correct key (no typos)
- [ ] App has been rebuilt after updating `.env`

## Still Not Working?

1. **Create a new API key:**
   - Go to Credentials
   - Click "Create Credentials" > "API Key"
   - Copy the new key
   - Update `.env` and rebuild

2. **Check billing:**
   - Ensure billing is enabled on your Google Cloud project
   - Maps API requires a billing account (but has free tier)

3. **Check project:**
   - Make sure you're using the API key from the correct Google Cloud project
