#!/bin/bash

# Manual fix for PostgreSQL authentication
# This script will guide you through fixing pg_hba.conf

PG_HBA="/opt/homebrew/var/postgresql@14/pg_hba.conf"

echo "🔧 Fixing PostgreSQL Authentication (PostgreSQL 14)"
echo ""
echo "Config file: $PG_HBA"
echo ""

if [ ! -f "$PG_HBA" ]; then
    echo "❌ Config file not found at: $PG_HBA"
    echo ""
    echo "Please find it manually:"
    echo "  find /opt/homebrew/var -name pg_hba.conf"
    exit 1
fi

# Backup
echo "📦 Creating backup..."
cp "$PG_HBA" "$PG_HBA.backup.$(date +%Y%m%d_%H%M%S)"
echo "✅ Backup created"
echo ""

# Show current config
echo "Current authentication settings:"
grep -E "^local|^host.*127.0.0.1|^host.*::1" "$PG_HBA" | head -5
echo ""

# Create fixed version
echo "🔧 Updating to 'trust' authentication for local connections..."
echo ""

# Read the file and replace authentication methods
sed -i.bak \
    -e 's/^local[[:space:]]*all[[:space:]]*all[[:space:]]*.*$/local   all             all                                     trust/' \
    -e 's/^host[[:space:]]*all[[:space:]]*all[[:space:]]*127\.0\.0\.1\/32[[:space:]]*.*$/host    all             all             127.0.0.1\/32            trust/' \
    -e 's/^host[[:space:]]*all[[:space:]]*all[[:space:]]*::1\/128[[:space:]]*.*$/host    all             all             ::1\/128                 trust/' \
    "$PG_HBA"

echo "✅ Updated pg_hba.conf"
echo ""

# Show new config
echo "New authentication settings:"
grep -E "^local|^host.*127.0.0.1|^host.*::1" "$PG_HBA" | head -5
echo ""

# Restart PostgreSQL
echo "🔄 Restarting PostgreSQL..."
if brew services restart postgresql@14 2>/dev/null; then
    echo "✅ PostgreSQL restarted"
elif brew services restart postgresql 2>/dev/null; then
    echo "✅ PostgreSQL restarted"
else
    echo "⚠️  Could not restart automatically"
    echo "   Please restart manually:"
    echo "   brew services restart postgresql@14"
fi

echo ""
echo "✅ Done! Now try:"
echo "   createdb voixa_db"
echo "   or"
echo "   psql postgres"

