# Scripts Directory

## Available Scripts

### `build-and-sync.sh`
**Full build and sync** - Use this for complete rebuilds

```bash
./scripts/build-and-sync.sh
# or
npm run build:sync
```

### `quick-sync.sh`
**Quick sync only** - Use this for small changes (no rebuild)

```bash
./scripts/quick-sync.sh
# or
npm run quick:sync
```

### `watch-and-sync.js`
**Auto-watch mode** - Watches for changes and auto-syncs

```bash
npm run watch:android
```

### `dev-android.sh`
**Development setup** - Builds, syncs, and opens Android Studio

```bash
npm run dev:android
```

## Usage from Android Studio

**Easiest way:**
```bash
cd ../frontend && npm run build:sync
```

**Or use full path:**
```bash
/Users/aayushijain/Work/mobile-app/frontend/scripts/build-and-sync.sh
```

