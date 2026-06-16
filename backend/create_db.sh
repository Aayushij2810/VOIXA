#!/bin/bash

# Create database using existing postgres user (password: root)

echo "🗄️  Creating database 'voixa_db' with postgres/root..."
echo ""

# Set password for psql
export PGPASSWORD="root"

# Create database
if createdb -U postgres -h localhost voixa_db 2>/dev/null; then
    echo "✅ Database 'voixa_db' created successfully!"
elif psql -U postgres -h localhost -d postgres -c "CREATE DATABASE voixa_db;" 2>/dev/null; then
    echo "✅ Database 'voixa_db' created successfully!"
else
    echo "❌ Failed to create database"
    echo ""
    echo "Trying to check if database already exists..."
    if psql -U postgres -h localhost -lqt | cut -d \| -f 1 | grep -qw voixa_db; then
        echo "✅ Database 'voixa_db' already exists!"
    else
        echo "❌ Error creating database. Check PostgreSQL connection:"
        echo "   psql -U postgres -h localhost -d postgres"
        exit 1
    fi
fi

# Ensure .env file exists with correct credentials
echo ""
echo "📝 Checking .env file..."

if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env << 'EOF'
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
    echo "✅ .env file created"
else
    echo "✅ .env file exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Test the connection:"
echo "  source venv/bin/activate"
echo "  python manage.py migrate"
echo ""
