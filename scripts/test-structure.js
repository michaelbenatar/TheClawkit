// Test script to verify QuickClaw structure
const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'package.json',
  'src/main/index.js',
  'src/main/preload.js',
  'src/renderer/index.html',
  'src/renderer/app.js',
  'lib/ollama-manager.js',
  'lib/openclaw-manager.js',
  'assets/tray-icon.png',
  'assets/icon.png',
  'README.md'
];

const requiredDependencies = [
  'electron',
  'electron-builder',
  'react',
  'react-dom',
  'qrcode',
  'sharp'
];

console.log('🔍 Testing QuickClaw structure...\n');

let errors = 0;

// Check files
console.log('📁 Checking required files...');
for (const file of requiredFiles) {
  const filePath = path.join(__dirname, '..', file);
  try {
    fs.accessSync(filePath);
    console.log(`  ✓ ${file}`);
  } catch {
    console.log(`  ✗ ${file} - MISSING`);
    errors++;
  }
}

// Check package.json
console.log('\n📦 Checking package.json...');
const pkg = require('../package.json');

// Check dependencies
console.log('\n  Dependencies:');
for (const dep of requiredDependencies) {
  if (pkg.dependencies[dep]) {
    console.log(`    ✓ ${dep}`);
  } else {
    console.log(`    ✗ ${dep} - MISSING`);
    errors++;
  }
}

// Check scripts
console.log('\n  Scripts:');
const requiredScripts = ['start', 'build', 'build:mac', 'build:win', 'build:linux'];
for (const script of requiredScripts) {
  if (pkg.scripts[script]) {
    console.log(`    ✓ ${script}: ${pkg.scripts[script]}`);
  } else {
    console.log(`    ✗ ${script} - MISSING`);
    errors++;
  }
}

// Check build config
console.log('\n  Build config:');
if (pkg.build) {
  console.log(`    ✓ build.appId: ${pkg.build.appId}`);
  console.log(`    ✓ build.mac: ${pkg.build.mac ? 'configured' : 'missing'}`);
  console.log(`    ✓ build.win: ${pkg.build.win ? 'configured' : 'missing'}`);
  console.log(`    ✓ build.linux: ${pkg.build.linux ? 'configured' : 'missing'}`);
} else {
  console.log('    ✗ build config - MISSING');
  errors++;
}

// Summary
console.log('\n' + '='.repeat(50));
if (errors === 0) {
  console.log('✅ All checks passed! QuickClaw structure is valid.');
  console.log('\nNext steps:');
  console.log('  1. npm start - Test in development mode');
  console.log('  2. npm run build - Build for your platform');
  console.log('  3. Check BUILD_CHECKLIST.md for full testing');
} else {
  console.log(`❌ Found ${errors} error(s). Please fix before building.`);
  process.exit(1);
}
