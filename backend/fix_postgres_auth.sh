#!/bin/bash

# Fix PostgreSQL authentication and create database

echo "🔧 Fixing PostgreSQL authentication..."

# Try different methods to create the database

# Method 1: Try as postgres user (no password, trust auth)
echo "Attempting Method 1: Using postgres user..."
if createdb -U postgres voixa_db 2>/dev/null; then
    echo "✅ Database created successfully using 'postgres' user"
    echo ""
    echo "Update your .env file:"
    echo "  DB_USER=postgres"
    exit 0
fi

# Method 2: Try with current macOS username (peer auth)
CURRENT_USER=$(whoami)
echo "Attempting Method 2: Using current user '$CURRENT_USER'..."
if createdb voixa_db 2>/dev/null; then
    echo "✅ Database created successfully using '$CURRENT_USER' user"
    echo ""
    echo "Update your .env file:"
    echo "  DB_USER=$CURRENT_USER"
    exit 0
fi

# Method 3: Connect via psql and create manually
echo "Attempting Method 3: Manual creation via psql..."
if psql -U postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ Database created successfully"
    echo ""
    echo "Update your .env file:"
    echo "  DB_USER=postgres"
    exit 0
fi

# Method 4: Try with current user via psql
if psql -d postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ Database created successfully"
    echo ""
    echo "Update your .env file:"
    echo "  DB_USER=$CURRENT_USER"
    exit 0
fi

echo "❌ Could not create database automatically"
echo ""
echo "Please try one of these manual methods:"
echo ""
echo "Method A: Connect without password (trust auth)"
echo "  psql postgres"
echo "  CREATE DATABASE voixa_db;"
echo "  \\q"
echo ""
echo "Method B: Use your macOS username"
echo "  createdb voixa_db"
echo "  (Then update .env: DB_USER=$CURRENT_USER)"
echo ""
echo "Method C: Set password for postgres user"
echo "  psql postgres"
echo "  ALTER USER postgres PASSWORD 'root';"
echo "  CREATE DATABASE voixa_db;"
echo "  \\q"

