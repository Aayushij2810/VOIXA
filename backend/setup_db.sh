#!/bin/bash

# PostgreSQL Database Setup Script for VOIXA

echo "🗄️  Setting up PostgreSQL database for VOIXA..."

# Database configuration (matches .env defaults)
DB_NAME="voixa_db"
DB_USER="postgres"
DB_PASSWORD="root"

# Check if PostgreSQL is running
if ! pg_isready -U $DB_USER > /dev/null 2>&1; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    echo "   On macOS: brew services start postgresql"
    echo "   On Linux: sudo systemctl start postgresql"
    exit 1
fi

echo "✅ PostgreSQL is running"

# Check if database exists
if psql -U $DB_USER -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo "⚠️  Database '$DB_NAME' already exists"
    read -p "Do you want to drop and recreate it? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🗑️  Dropping existing database..."
        dropdb -U $DB_USER $DB_NAME
        echo "✅ Database dropped"
    else
        echo "✅ Using existing database"
        exit 0
    fi
fi

# Create database
echo "📦 Creating database '$DB_NAME'..."
createdb -U $DB_USER $DB_NAME

if [ $? -eq 0 ]; then
    echo "✅ Database '$DB_NAME' created successfully!"
    echo ""
    echo "Next steps:"
    echo "  1. Make sure your .env file has the correct database settings"
    echo "  2. Run migrations: python manage.py migrate"
else
    echo "❌ Failed to create database"
    echo "   Make sure PostgreSQL user '$DB_USER' has permission to create databases"
    exit 1
fi

