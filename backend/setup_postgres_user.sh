#!/bin/bash

# Setup PostgreSQL with postgres user and root password

echo "🔐 Setting up PostgreSQL user: postgres / root"
echo ""

# First, try to fix authentication if needed
echo "Step 1: Checking authentication..."
PG_HBA="/opt/homebrew/var/postgresql@14/pg_hba.conf"

if [ -f "$PG_HBA" ]; then
    # Check if trust is already set
    if grep -q "^local.*all.*all.*trust" "$PG_HBA" 2>/dev/null; then
        echo "✅ Authentication already set to 'trust'"
    else
        echo "⚠️  Authentication may need fixing. Run ./fix_auth_manual.sh first if needed."
    fi
else
    echo "⚠️  Could not find pg_hba.conf. You may need to fix authentication manually."
fi

echo ""
echo "Step 2: Setting password for 'postgres' user..."
echo ""

# Try to connect and set password
# Method 1: Connect as current user (if trust is enabled) and set postgres password
if psql -d postgres -c "ALTER USER postgres WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password set for 'postgres' user!"
elif psql -U postgres -d postgres -c "ALTER USER postgres WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password set for 'postgres' user!"
else
    echo "⚠️  Could not set password automatically."
    echo ""
    echo "Try connecting manually:"
    echo "  psql postgres"
    echo "  ALTER USER postgres WITH PASSWORD 'root';"
    echo "  \\q"
    echo ""
    echo "Or if that doesn't work, try:"
    echo "  psql -U postgres postgres"
    echo "  ALTER USER postgres WITH PASSWORD 'root';"
    echo "  \\q"
fi

echo ""
echo "Step 3: Creating database 'voixa_db'..."
echo ""

# Try to create database
if psql -U postgres -d postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ Database 'voixa_db' created!"
elif createdb -U postgres voixa_db 2>/dev/null; then
    echo "✅ Database 'voixa_db' created!"
else
    echo "⚠️  Could not create database automatically."
    echo ""
    echo "Try manually:"
    echo "  createdb -U postgres voixa_db"
    echo "  or"
    echo "  psql -U postgres postgres -c \"CREATE DATABASE voixa_db;\""
fi

echo ""
echo "Step 4: Updating .env file..."
echo ""

# Create/update .env file
ENV_FILE=".env"

cat > "$ENV_FILE" << EOF
# Django Settings
SECRET_KEY=django-insecure-voixa-dev-key-change-in-production
DEBUG=True

# Database Configuration
DB_ENGINE=postgresql
DB_NAME=voixa_db
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=5432
EOF

echo "✅ .env file updated with:"
echo "   DB_USER=postgres"
echo "   DB_PASSWORD=root"
echo "   DB_NAME=voixa_db"
echo ""

echo "✅ Setup complete!"
echo ""
echo "Now test the connection:"
echo "  source venv/bin/activate"
echo "  python manage.py migrate"
echo ""
