# Running on Physical Android Device

## Issue
When running the app on a **physical Android device** (not emulator), you need to use your computer's local network IP address instead of `10.0.2.2`.

## Solution

### 1. Find Your Computer's IP Address

**macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```
Look for your local network IP (usually starts with `192.168.x.x` or `10.x.x.x` or `172.x.x.x`)

### 2. Update `.env` File

Edit `/Users/aayushijain/Work/mobile-app/frontend/.env` and add:
```env
REACT_APP_API_URL=http://YOUR_IP_ADDRESS:8000
```

For example, if your IP is `172.20.10.2`:
```env
REACT_APP_API_URL=http://172.20.10.2:8000
```

### 3. Make Sure Backend is Running on 0.0.0.0

The backend server must be accessible from your network:

```bash
cd /Users/aayushijain/Work/mobile-app/backend
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

**Important:** Use `0.0.0.0:8000` not `localhost:8000`

### 4. Ensure Same Network

- Your computer and Android device must be on the **same Wi-Fi network**
- Make sure your firewall allows connections on port 8000

### 5. Rebuild the App

After updating `.env`, rebuild the app:

```bash
cd /Users/aayushijain/Work/mobile-app/frontend
npm run build
npx cap sync android
```

Then rebuild in Android Studio or run:
```bash
npx cap run android
```

## Troubleshooting

### Still getting "Failed to fetch":
1. **Check IP address** - Make sure you're using the correct IP (not `127.0.0.1` or `localhost`)
2. **Verify backend is running** - Test from your computer: `curl http://YOUR_IP:8000/api/auth/login/`
3. **Check firewall** - macOS firewall might be blocking connections
4. **Same network** - Both devices must be on the same Wi-Fi
5. **Test connection** - Open `http://YOUR_IP:8000/api/auth/login/` in your phone's browser

### Finding Your IP Address Changes

If your IP address changes (common with DHCP), you'll need to update `.env` and rebuild.

### For Emulator vs Physical Device

- **Emulator**: Use `http://10.0.2.2:8000` (already configured)
- **Physical Device**: Use `http://YOUR_LOCAL_IP:8000` (set in `.env`)

The `.env` file takes priority, so setting `REACT_APP_API_URL` will override the default emulator IP.
