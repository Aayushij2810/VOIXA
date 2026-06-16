# Database Setup Guide

## PostgreSQL Configuration

The backend uses PostgreSQL with environment-based configuration. This makes it easy to switch between local development and cloud production **without changing any code**.

## Local Development Setup

### 1. Install PostgreSQL

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database

```bash
# Automated setup
./setup_db.sh

# Or manually:
createdb -U postgres voixa_db
```

### 3. Configure .env

Create/update `.env` file:

```env
SECRET_KEY=your-secret-key
DEBUG=True

# Local PostgreSQL
DB_ENGINE=postgresql
DB_NAME=voixa_db
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=5432
```

### 4. Run Migrations

```bash
source venv/bin/activate
python manage.py migrate
```

## Cloud/Production Setup

### Option 1: Update .env File

Simply update your `.env` file with cloud credentials:

```env
SECRET_KEY=your-production-secret-key
DEBUG=False

# Cloud PostgreSQL (e.g., AWS RDS, Heroku, DigitalOcean)
DB_ENGINE=postgresql
DB_NAME=voixa_production
DB_USER=your_cloud_user
DB_PASSWORD=your_cloud_password
DB_HOST=your-cloud-host.com
DB_PORT=5432
```

**That's it!** No code changes needed. The same Django settings will work.

### Option 2: Environment Variables (Recommended for Cloud)

Many cloud platforms (Heroku, AWS, Railway, etc.) allow you to set environment variables directly. Set these:

- `DB_ENGINE=postgresql`
- `DB_NAME=your_database_name`
- `DB_USER=your_cloud_user`
- `DB_PASSWORD=your_cloud_password`
- `DB_HOST=your-cloud-host.com`
- `DB_PORT=5432`

The `.env` file will be ignored, and Django will use the platform's environment variables.

## Switching Between Local and Cloud

### To Switch to Cloud:

1. Update `.env` with cloud credentials (or set environment variables)
2. Restart the Django server
3. Done! No code changes needed.

### To Switch Back to Local:

1. Update `.env` with local credentials:
   ```env
   DB_HOST=localhost
   DB_NAME=voixa_db
   DB_USER=postgres
   DB_PASSWORD=root
   ```
2. Restart the Django server
3. Done!

## Testing Database Connection

```bash
# Activate virtual environment
source venv/bin/activate

# Test connection
python manage.py dbshell

# Or check if migrations work
python manage.py migrate --check
```

## Common Issues

### "FATAL: password authentication failed"

- Check that `DB_PASSWORD` in `.env` matches your PostgreSQL user password
- Default PostgreSQL user is `postgres`, password is `root` (as configured)

### "FATAL: database 'voixa_db' does not exist"

- Run `./setup_db.sh` to create the database
- Or manually: `createdb -U postgres voixa_db`

### "Connection refused"

- Make sure PostgreSQL is running:
  - macOS: `brew services start postgresql`
  - Linux: `sudo systemctl start postgresql`
- Check `DB_HOST` and `DB_PORT` in `.env`

### Cloud Connection Issues

- Verify firewall rules allow connections from your server IP
- Check that `DB_HOST` is the correct hostname (not localhost)
- Ensure SSL is configured if required (add to `OPTIONS` in settings.py if needed)

## Using SQLite for Testing

If you want to use SQLite instead (for quick testing):

```env
DB_ENGINE=sqlite
```

This will automatically use SQLite and ignore PostgreSQL settings.

## Database Backup

### Local Backup:
```bash
pg_dump -U postgres voixa_db > backup.sql
```

### Restore:
```bash
psql -U postgres voixa_db < backup.sql
```

## Production Checklist

- [ ] Use strong `SECRET_KEY` (not the default)
- [ ] Set `DEBUG=False`
- [ ] Use cloud database credentials
- [ ] Configure proper CORS origins
- [ ] Set up database backups
- [ ] Use SSL for database connections (if required)
- [ ] Configure proper `ALLOWED_HOSTS`

