#!/bin/bash

# Start Django server on all interfaces for Android emulator access
# This allows the Android emulator to connect via 10.0.2.2:8000

cd "$(dirname "$0")"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Kill any existing server on port 8000
lsof -ti:8000 | xargs kill 2>/dev/null

# Start the server on all interfaces
echo "Starting Django server on 0.0.0.0:8000..."
echo "Accessible from Android emulator at: http://10.0.2.2:8000"
echo "Accessible from localhost at: http://localhost:8000"
echo ""
python manage.py runserver 0.0.0.0:8000
