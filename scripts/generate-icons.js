const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function generateIcons() {
  const assetsDir = path.join(__dirname, '../assets');
  
  // Create a simple colored rectangle as base
  const svg = Buffer.from(`
    <svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="256" height="256" fill="url(#grad)" rx="48"/>
      <text x="128" y="180" font-size="120" text-anchor="middle" fill="white" font-family="Arial, sans-serif">🐾</text>
    </svg>
  `);

  // Generate tray icon (16x16 and 32x32)
  await sharp(svg)
    .resize(16, 16)
    .png()
    .toFile(path.join(assetsDir, 'tray-icon.png'));
  
  console.log('✓ Tray icon created (16x16)');

  await sharp(svg)
    .resize(32, 32)
    .png()
    .toFile(path.join(assetsDir, 'tray-icon@2x.png'));
  
  console.log('✓ Tray icon @2x created (32x32)');

  // Generate app icons
  await sharp(svg)
    .resize(256, 256)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  
  console.log('✓ App icon created (256x256)');

  await sharp(svg)
    .resize(512, 512)
    .png()
    .toFile(path.join(assetsDir, 'icon@2x.png'));
  
  console.log('✓ App icon @2x created (512x512)');

  console.log('\n✨ All icons generated successfully!');
  console.log('\nFor production, you should create proper .icns (Mac) and .ico (Windows) files.');
  console.log('Use tools like:');
  console.log('  - iconutil (Mac)');
  console.log('  - png2icons (npm package)');
}

generateIcons().catch(console.error);
