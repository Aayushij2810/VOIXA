#!/bin/bash

# Create .env file for VOIXA backend

if [ -f ".env" ]; then
    echo "⚠️  .env file already exists"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "✅ Keeping existing .env file"
        exit 0
    fi
fi

cat > .env << 'EOF'
# Django Settings
SECRET_KEY=django-insecure-voixa-dev-key-change-in-production
DEBUG=True

# Database Configuration (PostgreSQL)
DB_ENGINE=postgresql
DB_NAME=voixa_db
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=5432
EOF

echo "✅ Created .env file with PostgreSQL configuration"
echo ""
echo "Next steps:"
echo "  1. Make sure PostgreSQL is installed and running"
echo "  2. Create the database: ./setup_db.sh"
echo "  3. Run migrations: python manage.py migrate"

