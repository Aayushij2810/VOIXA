#!/bin/bash

# Simple script to create PostgreSQL database for VOIXA

echo "🗄️  Creating PostgreSQL database for VOIXA..."

# Try different connection methods
CURRENT_USER=$(whoami)

echo ""
echo "Attempting to create database 'voixa_db'..."
echo ""

# Method 1: Try with current user (peer authentication)
echo "Method 1: Using current user '$CURRENT_USER' (peer auth)..."
if createdb voixa_db 2>/dev/null; then
    echo "✅ SUCCESS! Database 'voixa_db' created using user '$CURRENT_USER'"
    echo ""
    echo "📝 Update your .env file with:"
    echo "   DB_USER=$CURRENT_USER"
    echo "   DB_PASSWORD="
    exit 0
fi

# Method 2: Try connecting via psql with current user
echo ""
echo "Method 2: Connecting via psql with current user..."
if psql -d postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ SUCCESS! Database 'voixa_db' created"
    echo ""
    echo "📝 Update your .env file with:"
    echo "   DB_USER=$CURRENT_USER"
    echo "   DB_PASSWORD="
    exit 0
fi

# Method 3: Try with postgres user (might need password)
echo ""
echo "Method 3: Trying with 'postgres' user..."
echo "You may be prompted for a password. If it fails, we'll try another method."
if PGPASSWORD=root psql -U postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ SUCCESS! Database 'voixa_db' created using 'postgres' user"
    echo ""
    echo "📝 Your .env file should have:"
    echo "   DB_USER=postgres"
    echo "   DB_PASSWORD=root"
    exit 0
fi

# Method 4: Interactive psql
echo ""
echo "Method 4: Interactive method"
echo "Please follow these steps:"
echo ""
echo "1. Run: psql postgres"
echo "   (If it asks for password, try pressing Enter or use your macOS password)"
echo ""
echo "2. Once you see 'postgres=#', type:"
echo "   CREATE DATABASE voixa_db;"
echo ""
echo "3. Then type:"
echo "   \\q"
echo ""
echo "Alternative: If psql postgres doesn't work, try:"
echo "   psql -d postgres"
echo "   or"
echo "   psql -U $CURRENT_USER postgres"
echo ""

# Check PostgreSQL status
echo "Checking PostgreSQL status..."
if pg_isready > /dev/null 2>&1; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL might not be running"
    echo "   Try: brew services start postgresql"
fi

