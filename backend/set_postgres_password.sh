#!/bin/bash

# Alternative: Set password for PostgreSQL user

echo "🔐 Setting PostgreSQL Password..."
echo ""

CURRENT_USER=$(whoami)

echo "This script will help you set a password for PostgreSQL user '$CURRENT_USER'"
echo ""

# Method 1: Try to connect as superuser and set password
echo "Method 1: Setting password via superuser connection..."
echo ""

# Try to find if there's a way to connect as superuser
if sudo -u _postgres psql postgres -c "ALTER USER $CURRENT_USER WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password set successfully!"
    echo "   Username: $CURRENT_USER"
    echo "   Password: root"
    exit 0
fi

# Method 2: Try connecting to template1 and creating user with password
echo "Method 2: Creating user with password..."
echo ""

# Try connecting without password first (if trust is enabled)
if psql -d template1 -c "CREATE USER $CURRENT_USER WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ User created with password!"
elif psql -d template1 -c "ALTER USER $CURRENT_USER WITH PASSWORD 'root';" 2>/dev/null; then
    echo "✅ Password updated!"
else
    echo "⚠️  Could not set password automatically"
    echo ""
    echo "Please try one of these manual methods:"
    echo ""
    echo "Option A: Fix authentication (recommended)"
    echo "  ./fix_postgres_password.sh"
    echo ""
    echo "Option B: Connect as superuser and set password"
    echo "  sudo -u _postgres psql postgres"
    echo "  ALTER USER $CURRENT_USER WITH PASSWORD 'root';"
    echo "  \\q"
    echo ""
    echo "Option C: Use a different PostgreSQL user"
    echo "  Check if 'postgres' user exists:"
    echo "  psql -U postgres postgres"
    echo "  (If it works, use DB_USER=postgres in .env)"
fi

