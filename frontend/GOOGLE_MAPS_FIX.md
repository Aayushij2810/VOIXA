# Fix Google Maps API Error

## Problem
The map shows "Oops! Something went wrong" error. This is usually caused by:
1. Invalid API key
2. Maps JavaScript API not enabled
3. API key restrictions

## Solution Steps

### 1. Verify Your API Key
Your current API key starts with "Alza" but should start with "AIza" (capital A, capital I).

**Get the correct API key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials)
2. Find your API key in the credentials list
3. Click on it to view details
4. Copy the full key (it should start with "AIza...")

### 2. Enable Maps JavaScript API
1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Search for "Maps JavaScript API"
3. Click "Enable" if not already enabled

### 3. Update Your .env File
Replace the API key in `frontend/.env`:
```
REACT_APP_GOOGLE_MAPS_API_KEY=AIza...your_actual_key_here
```

### 4. Check API Key Restrictions
1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your API key
3. Under "Application restrictions":
   - For development: Select "None" (or add your domains)
   - For Android: Add your package name
4. Under "API restrictions":
   - Select "Restrict key"
   - Enable "Maps JavaScript API"

### 5. Rebuild Your App
```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build:android
```

### 6. Test the API Key
You can test if your API key works by visiting this URL in a browser:
```
https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY
```

If it works, you'll see JavaScript code. If not, you'll see an error.

## Common Issues

**"RefererNotAllowedMapError"**
- Your API key has HTTP referrer restrictions
- Add your domain to allowed referrers or remove restrictions for testing

**"This API project is not authorized to use this API"**
- Maps JavaScript API is not enabled
- Enable it in the API Library

**"InvalidKeyMapError"**
- API key is incorrect or doesn't exist
- Double-check you copied the full key correctly
