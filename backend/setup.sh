#!/bin/bash

# VOIXA Backend Setup Script

echo "🚀 Setting up VOIXA Backend..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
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
    echo "⚠️  Make sure PostgreSQL is running and database 'voixa_db' exists"
    echo "   Create database: createdb -U postgres voixa_db"
fi

# Run migrations
echo "🗄️  Running database migrations..."
python manage.py migrate

# Create default admin user (optional)
echo ""
read -p "Create a superuser? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    python manage.py createsuperuser
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the server:"
echo "  source venv/bin/activate"
echo "  python manage.py runserver"
echo ""
echo "API will be available at: http://localhost:8000/api/"


