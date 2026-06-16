# Starting the Backend Server for Android Emulator

## Issue
If you're getting "Failed to fetch" errors in the Android app, the backend server needs to be running and accessible from the emulator.

## Solution

### 1. Start the Backend Server

The backend must be running on `0.0.0.0:8000` (not just `localhost:8000`) to be accessible from the Android emulator:

```bash
cd /Users/aayushijain/Work/mobile-app/backend
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

**Important:** Use `0.0.0.0:8000` instead of `localhost:8000` or `127.0.0.1:8000`

### 2. Verify Backend is Running

You should see output like:
```
Starting development server at http://0.0.0.0:8000/
Quit the server with CONTROL-C.
```

### 3. Test the Connection

From your computer, test that the backend is accessible:
```bash
curl http://localhost:8000/api/auth/login/ -X POST -H "Content-Type: application/json" -d '{"username":"test","password":"test"}'
```

You should get a JSON response (even if it's an error about invalid credentials, that means the server is working).

### 4. Android Emulator Configuration

The Android app is configured to connect to:
- **Emulator**: `http://10.0.2.2:8000` (maps to host machine's localhost)
- **Physical Device**: Use your computer's local network IP (e.g., `http://10.14.140.77:8000`)

The network security config allows HTTP traffic, so this should work once the backend is running.

## Troubleshooting

### Backend not accessible from emulator:
1. Make sure you're using `0.0.0.0:8000` not `localhost:8000`
2. Check firewall settings - port 8000 should be open
3. Verify the backend is actually running: `lsof -i :8000`

### Still getting "Failed to fetch":
1. Check backend logs for errors
2. Verify CORS settings in `backend/voixa_backend/settings.py`
3. Make sure `ALLOWED_HOSTS = ['*']` is set (for development)
4. Try restarting the Android emulator

### Network Security Config
The app already has `network_security_config.xml` configured to allow cleartext HTTP traffic, which is needed for development.
