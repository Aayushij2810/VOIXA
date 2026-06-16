# PostgreSQL Connection Fix Guide

## The Problem

You're getting authentication errors when trying to connect to PostgreSQL. This is common on macOS.

## Quick Solution

### Step 1: Try the automated script

```bash
cd backend
./create_db_simple.sh
```

### Step 2: If that doesn't work, try these methods:

#### Method A: Connect without specifying user (uses your macOS username)

```bash
psql postgres
```

If this works, you'll see `postgres=#` prompt. Then type:
```sql
CREATE DATABASE voixa_db;
\q
```

Then update your `.env`:
```env
DB_USER=aayushijain
DB_PASSWORD=
```

#### Method B: Connect directly to template database

```bash
psql -d template1
```

Then:
```sql
CREATE DATABASE voixa_db;
\q
```

#### Method C: Use createdb command (no password needed)

```bash
createdb voixa_db
```

If this works, update `.env`:
```env
DB_USER=aayushijain
DB_PASSWORD=
```

#### Method D: Fix PostgreSQL authentication

If nothing works, PostgreSQL might be configured to require passwords. Let's fix the authentication:

1. Find PostgreSQL config file:
   ```bash
   find /usr/local/var/postgres -name pg_hba.conf 2>/dev/null
   find /opt/homebrew/var/postgres -name pg_hba.conf 2>/dev/null
   ```

2. Edit `pg_hba.conf` and change this line:
   ```
   # Change from:
   host    all             all             127.0.0.1/32            md5
   
   # To:
   host    all             all             127.0.0.1/32            trust
   ```

3. Restart PostgreSQL:
   ```bash
   brew services restart postgresql
   ```

## After Creating Database

1. **Update `.env` file** with the correct user:
   ```env
   DB_ENGINE=postgresql
   DB_NAME=voixa_db
   DB_USER=aayushijain  # or 'postgres' if that worked
   DB_PASSWORD=         # leave empty if no password needed
   DB_HOST=localhost
   DB_PORT=5432
   ```

2. **Test the connection**:
   ```bash
   source venv/bin/activate
   python manage.py migrate
   ```

## Common Issues

### "psql: command not found"
PostgreSQL is not installed. Install it:
```bash
brew install postgresql
brew services start postgresql
```

### "Connection refused"
PostgreSQL is not running. Start it:
```bash
brew services start postgresql
```

### "FATAL: database does not exist"
You need to create it first (see methods above).

### "FATAL: password authentication failed"
Try using your macOS username instead of `postgres`, or fix authentication (Method D above).

