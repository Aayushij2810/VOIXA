# API Configuration Guide

## Backend API Integration

The frontend is now connected to the Django backend API. The authentication (register/login) now uses the real backend.

## API URL Configuration

The API URL is automatically configured based on the platform:

- **Web/iOS Simulator**: `http://localhost:8000`
- **Android Emulator**: `http://10.0.2.2:8000` (maps to host machine's localhost)
- **Android Physical Device**: Your computer's local IP address (e.g., `http://192.168.1.100:8000`)

## Finding Your Local IP (for Android Physical Device)

### macOS:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### Windows:
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

### Linux:
```bash
hostname -I
```

## Custom API URL

To use a custom API URL, create a `.env` file in the `frontend/` directory:

```env
REACT_APP_API_URL=http://your-api-url:8000
```

Then rebuild the app:
```bash
npm run build:android
```

## Testing

1. **Start Django Backend**:
   ```bash
   cd backend
   source venv/bin/activate
   python manage.py runserver
   ```

2. **Test Credentials**:
   - Username: `admin`
   - Password: `1`

3. **Register New User**:
   - Use the Register page in the app
   - All data is stored in PostgreSQL database

## Troubleshooting

### "Network error" on Android Emulator
- Make sure Django server is running
- Android emulator uses `10.0.2.2` to access host machine
- Check that the API URL in `src/config/api.ts` is correct

### "Network error" on Android Physical Device
- Find your computer's local IP address
- Update `src/config/api.ts` to use your IP instead of `10.0.2.2`
- Make sure your phone and computer are on the same WiFi network
- Make sure Django CORS settings allow your IP

### CORS Errors
- Check `backend/voixa_backend/settings.py` CORS settings
- Make sure `CORS_ALLOWED_ORIGINS` includes your frontend URL
- For development, you can temporarily use `CORS_ALLOW_ALL_ORIGINS = True`
