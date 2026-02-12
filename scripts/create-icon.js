// Simple script to create a basic tray icon
const fs = require('fs');
const path = require('path');

// Create a simple SVG icon
const svg = `
<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" fill="#667eea" rx="6"/>
  <text x="16" y="23" font-size="20" text-anchor="middle" fill="white" font-family="Arial">🐾</text>
</svg>
`;

const svgPath = path.join(__dirname, '../assets/icon.svg');
fs.writeFileSync(svgPath, svg);

console.log('✓ Icon SVG created at', svgPath);
console.log('\nTo create PNG icons, use:');
console.log('  npm install -g svg2png-cli');
console.log('  svg2png assets/icon.svg assets/tray-icon.png -w 32 -h 32');
