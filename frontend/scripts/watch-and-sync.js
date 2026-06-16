#!/usr/bin/env node

/**
 * Watch script for automatic rebuild and Capacitor sync
 * Monitors src/ directory for changes and automatically:
 * 1. Builds the React app
 * 2. Syncs with Capacitor
 * 3. Updates Android app automatically
 */

const { exec } = require('child_process');
const chokidar = require('chokidar');
const path = require('path');

const SRC_DIR = path.join(__dirname, '../src');
const BUILD_CMD = 'npm run build';
const SYNC_CMD = 'npx cap sync android';

let buildTimeout;
let isBuilding = false;

console.log('🚀 VOIXA Watch & Sync Started');
console.log('📁 Watching:', SRC_DIR);
console.log('⏳ Waiting for changes...\n');

// Watch for changes in src directory
const watcher = chokidar.watch(SRC_DIR, {
  ignored: /(^|[\/\\])\../, // ignore dotfiles
  persistent: true,
  ignoreInitial: true,
});

// Debounced build function
function buildAndSync() {
  if (isBuilding) {
    console.log('⏸️  Build already in progress, queuing...');
    return;
  }

  isBuilding = true;
  console.log('\n🔄 Changes detected! Building...');

  // Build React app
  exec(BUILD_CMD, { cwd: path.join(__dirname, '..') }, (buildError, buildStdout, buildStderr) => {
    if (buildError) {
      console.error('❌ Build failed:', buildError.message);
      isBuilding = false;
      return;
    }

    console.log('✅ Build complete! Syncing with Capacitor...');

    // Sync with Capacitor
    exec(SYNC_CMD, { cwd: path.join(__dirname, '..') }, (syncError, syncStdout, syncStderr) => {
      if (syncError) {
        console.error('❌ Sync failed:', syncError.message);
      } else {
        console.log('✅ Sync complete! Android app updated.');
        console.log('📱 Changes should be visible in your Android app now.\n');
      }
      isBuilding = false;
      console.log('⏳ Waiting for changes...\n');
    });
  });
}

// Watch for file changes
watcher
  .on('change', (filePath) => {
    console.log(`📝 Changed: ${path.relative(SRC_DIR, filePath)}`);
    
    // Debounce: wait 1 second after last change
    clearTimeout(buildTimeout);
    buildTimeout = setTimeout(buildAndSync, 1000);
  })
  .on('add', (filePath) => {
    console.log(`➕ Added: ${path.relative(SRC_DIR, filePath)}`);
    clearTimeout(buildTimeout);
    buildTimeout = setTimeout(buildAndSync, 1000);
  })
  .on('unlink', (filePath) => {
    console.log(`🗑️  Deleted: ${path.relative(SRC_DIR, filePath)}`);
    clearTimeout(buildTimeout);
    buildTimeout = setTimeout(buildAndSync, 1000);
  })
  .on('error', (error) => {
    console.error('❌ Watcher error:', error);
  });

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n👋 Stopping watch...');
  watcher.close();
  process.exit(0);
});

console.log('💡 Press Ctrl+C to stop\n');

