# 🔌 Backend Connection Guide

## Android Emulator vs Physical Device

### Android Emulator
The Android emulator uses a **special IP address** to access your host machine:
- **Use: `http://10.0.2.2:8000`**
- This IP (`10.0.2.2`) automatically maps to `localhost` on your computer
- Make sure backend is running on `0.0.0.0:8000` (not just `localhost:8000`)

### Physical Android Device
For a physical device on the same network:
- **Use: `http://YOUR_COMPUTER_IP:8000`** (e.g., `http://10.14.140.77:8000`)
- Find your IP: `ifconfig | grep "inet "` (macOS/Linux) or `ipconfig` (Windows)
- Make sure backend is running on `0.0.0.0:8000`
- Make sure your phone and computer are on the same WiFi network

## Current Configuration

The app is currently configured for **Android Emulator**:
- API URL: `http://10.0.2.2:8000`

## To Change for Physical Device

1. Find your computer's IP address:
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

2. Update `frontend/package.json` line 47:
   ```json
   "build:android": "REACT_APP_API_URL=http://YOUR_IP:8000 npm run build && npx cap sync android",
   ```

3. Or update `frontend/src/config/api.ts` line 31:
   ```typescript
   return 'http://YOUR_IP:8000';
   ```

4. Rebuild:
   ```bash
   cd frontend
   npm run build:android
   ```

## Verify Backend is Running

```bash
# Check if backend is running
lsof -i :8000

# Test connection from emulator perspective
curl http://10.0.2.2:8000/api/auth/login/
```

## Troubleshooting

### "Failed to connect to server"
1. ✅ Backend running? `python manage.py runserver 0.0.0.0:8000`
2. ✅ Using correct IP? (`10.0.2.2` for emulator, your IP for device)
3. ✅ Backend bound to `0.0.0.0`? (not just `localhost`)
4. ✅ Firewall blocking? (check macOS firewall settings)

### Test from Emulator
```bash
# From your computer, test if emulator can reach backend
adb shell
curl http://10.0.2.2:8000/api/auth/login/
```
