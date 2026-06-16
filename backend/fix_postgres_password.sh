#!/bin/bash

# Fix PostgreSQL password authentication issue

echo "🔧 Fixing PostgreSQL Authentication..."
echo ""

CURRENT_USER=$(whoami)
PG_DATA_DIR=""

# Find PostgreSQL data directory
if [ -d "/opt/homebrew/var/postgresql@14" ]; then
    PG_DATA_DIR="/opt/homebrew/var/postgresql@14"
elif [ -d "/opt/homebrew/var/postgres" ]; then
    PG_DATA_DIR="/opt/homebrew/var/postgres"
elif [ -d "/usr/local/var/postgres" ]; then
    PG_DATA_DIR="/usr/local/var/postgres"
else
    echo "❌ Could not find PostgreSQL data directory"
    echo "   Please find it manually and update pg_hba.conf"
    exit 1
fi

echo "📁 PostgreSQL data directory: $PG_DATA_DIR"

PG_HBA="$PG_DATA_DIR/pg_hba.conf"

if [ ! -f "$PG_HBA" ]; then
    echo "❌ Could not find pg_hba.conf at $PG_HBA"
    exit 1
fi

echo "📝 Found pg_hba.conf: $PG_HBA"
echo ""

# Backup the file
cp "$PG_HBA" "$PG_HBA.backup"
echo "✅ Created backup: $PG_HBA.backup"

# Check current configuration
echo "Current authentication method for local connections:"
grep -E "^local|^host.*127.0.0.1" "$PG_HBA" | head -3

echo ""
echo "🔧 Fixing authentication to use 'trust' for local connections..."
echo ""

# Create a temporary file with fixed configuration
cat > /tmp/pg_hba_fixed.conf << 'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# "local" is for Unix domain socket connections only
local   all             all                                     trust
# IPv4 local connections:
host    all             all             127.0.0.1/32            trust
# IPv6 local connections:
host    all             all             ::1/128                 trust
EOF

# Append original file (excluding the lines we're replacing)
grep -vE "^local.*all.*all|^host.*127.0.0.1.*all.*all|^host.*::1.*all.*all" "$PG_HBA" >> /tmp/pg_hba_fixed.conf

# Replace the original
mv /tmp/pg_hba_fixed.conf "$PG_HBA"

echo "✅ Updated pg_hba.conf to use 'trust' authentication"
echo ""

# Restart PostgreSQL
echo "🔄 Restarting PostgreSQL..."
if brew services restart postgresql 2>/dev/null; then
    echo "✅ PostgreSQL restarted"
elif pg_ctl -D "$PG_DATA_DIR" restart 2>/dev/null; then
    echo "✅ PostgreSQL restarted"
else
    echo "⚠️  Could not restart PostgreSQL automatically"
    echo "   Please restart it manually:"
    echo "   brew services restart postgresql"
    echo "   or"
    echo "   pg_ctl -D $PG_DATA_DIR restart"
fi

echo ""
echo "✅ Configuration updated!"
echo ""
echo "Now try creating the database:"
echo "  createdb voixa_db"
echo ""
echo "Or connect without password:"
echo "  psql postgres"
echo ""
echo "If you want to revert, restore from backup:"
echo "  cp $PG_HBA.backup $PG_HBA"
echo "  brew services restart postgresql"

