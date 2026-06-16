# Fix "Failed to fetch" on Android Emulator Login

The emulator can't reach your Django backend. Follow these steps:

## 1. Start the backend (required)

In a **new terminal**, run:

```bash
cd backend
python manage.py runserver 0.0.0.0:8000
```

Or use the start script:

```bash
cd backend
./start_server.sh
```

**Important:** Use `0.0.0.0:8000` (not just `runserver`). This lets the emulator reach your host machine.

## 2. Test the backend

In another terminal:

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"1"}'
```

If you get JSON back (even `{"success":false,...}`), the backend is running correctly.

## 3. API URL in .env for emulator

In `frontend/.env`, for the **Android emulator** use:

```
REACT_APP_API_URL=http://10.0.2.2:8000
```

`10.0.2.2` is the emulator’s alias for your host machine’s localhost.

For a **physical device**, use your computer’s IP (e.g. `http://172.20.10.2:8000`).

## 4. Rebuild the app

After changing `.env`:

```bash
cd frontend
npm run build:android
```

Then run the app from Android Studio again.

## Summary

1. Backend must be running: `python manage.py runserver 0.0.0.0:8000`
2. `.env` for emulator: `REACT_APP_API_URL=http://10.0.2.2:8000`
3. Rebuild: `npm run build:android`
