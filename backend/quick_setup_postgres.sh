#!/bin/bash

# Quick setup: Set postgres password to 'root' and create database

echo "🔐 Quick PostgreSQL Setup (postgres/root)"
echo ""

# Step 1: Fix authentication first (if needed)
echo "Step 1: Ensuring local authentication works..."
PG_HBA="/opt/homebrew/var/postgresql@14/pg_hba.conf"

if [ -f "$PG_HBA" ]; then
    # Check if we need to set trust
    if ! grep -qE "^local.*all.*all.*trust" "$PG_HBA" 2>/dev/null; then
        echo "⚠️  Authentication may need fixing. Trying to connect anyway..."
    fi
fi

# Step 2: Try to connect and set password
echo ""
echo "Step 2: Setting password for 'postgres' user to 'root'..."

# Export password for psql
export PGPASSWORD=""

# Try multiple methods to set password
if psql -d postgres -c "ALTER USER postgres WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password set successfully!"
elif psql -U postgres -d postgres -c "ALTER USER postgres WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password set successfully!"
else
    echo "⚠️  Could not set password. Trying to connect without password..."
    echo ""
    echo "If this fails, you may need to:"
    echo "  1. Run: ./fix_auth_manual.sh (to enable trust authentication)"
    echo "  2. Then run this script again"
    echo ""
    echo "Or manually:"
    echo "  psql postgres"
    echo "  ALTER USER postgres WITH PASSWORD 'root';"
    echo "  \\q"
fi

# Step 3: Create database
echo ""
echo "Step 3: Creating database 'voixa_db'..."

export PGPASSWORD="root"

if createdb -U postgres voixa_db 2>/dev/null; then
    echo "✅ Database 'voixa_db' created!"
elif psql -U postgres -d postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ Database 'voixa_db' created!"
else
    echo "⚠️  Could not create database. Trying without password..."
    export PGPASSWORD=""
    if createdb -U postgres voixa_db 2>/dev/null; then
        echo "✅ Database 'voixa_db' created!"
    else
        echo "❌ Failed to create database"
        echo ""
        echo "Try manually:"
        echo "  createdb -U postgres voixa_db"
        echo "  or"
        echo "  psql -U postgres postgres"
        echo "  CREATE DATABASE voixa_db;"
        echo "  \\q"
        exit 1
    fi
fi

# Step 4: Ensure .env file exists
echo ""
echo "Step 4: Ensuring .env file is configured..."

if [ ! -f ".env" ]; then
    ./create_env.sh
else
    echo "✅ .env file exists"
    # Check if it has correct values
    if ! grep -q "DB_USER=postgres" .env 2>/dev/null || ! grep -q "DB_PASSWORD=root" .env 2>/dev/null; then
        echo "⚠️  .env file exists but may not have correct credentials"
        echo "   Expected: DB_USER=postgres, DB_PASSWORD=root"
    else
        echo "✅ .env file has correct credentials"
    fi
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Test the connection:"
echo "  source venv/bin/activate"
echo "  python manage.py migrate"
echo ""
