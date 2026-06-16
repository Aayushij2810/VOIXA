# Quick Start - PostgreSQL Setup

## Step 1: Install PostgreSQL (if not installed)

**macOS:**
```bash
brew install postgresql@14
# or
brew install postgresql
```

**Check if PostgreSQL is already installed:**
```bash
which psql
# If it shows a path, PostgreSQL is installed
```

## Step 2: Start PostgreSQL

**macOS (Homebrew):**
```bash
brew services start postgresql
# or if using postgresql@14:
brew services start postgresql@14
```

**Alternative (if brew services doesn't work):**
```bash
pg_ctl -D /usr/local/var/postgres start
# or
pg_ctl -D /opt/homebrew/var/postgres start
```

**Check if PostgreSQL is running:**
```bash
psql -U postgres -c "SELECT version();"
```

## Step 3: Create Database

**Option A: Using the setup script (recommended)**
```bash
cd backend
./setup_db.sh
```

**Option B: Manual creation**
```bash
# Connect to PostgreSQL
psql -U postgres

# In PostgreSQL prompt, run:
CREATE DATABASE voixa_db;

# Exit PostgreSQL
\q
```

**Option C: One-liner**
```bash
createdb -U postgres voixa_db
```

## Step 4: Verify .env File

Make sure you have a `.env` file in the `backend/` directory with:

```env
DB_ENGINE=postgresql
DB_NAME=voixa_db
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=5432
```

## Step 5: Run Migrations

```bash
cd backend
source venv/bin/activate
python manage.py migrate
```

## Troubleshooting

### "psql: command not found"
PostgreSQL is not installed or not in PATH. Install it first (see Step 1).

### "FATAL: password authentication failed"
- The default PostgreSQL user might not be `postgres`
- Try your macOS username instead: `DB_USER=your_username`
- Or set a password for postgres user:
  ```bash
  psql postgres
  ALTER USER postgres PASSWORD 'root';
  ```

### "FATAL: database 'voixa_db' does not exist"
Run Step 3 to create the database.

### "Connection refused"
PostgreSQL is not running. Start it (see Step 2).

### "permission denied to create database"
You might need to use your macOS username instead of `postgres`:
```env
DB_USER=your_macos_username
```

Then create the database:
```bash
createdb voixa_db
```

