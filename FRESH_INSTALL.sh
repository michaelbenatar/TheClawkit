#!/bin/bash
echo "🦞 The Claw Kit - Fresh Install Script"
echo ""
echo "Step 1: Killing any running Claw Kit processes..."
pkill -f "The Claw Kit" 2>/dev/null
pkill -f "QuickClaw" 2>/dev/null
sleep 1

echo "Step 2: Removing old app from Applications..."
rm -rf "/Applications/The Claw Kit.app" 2>/dev/null
rm -rf "/Applications/QuickClaw.app" 2>/dev/null
sleep 1

echo "Step 3: Clearing app data..."
rm -rf ~/Library/Application\ Support/the-claw-kit 2>/dev/null
rm -rf ~/Library/Application\ Support/quickclaw 2>/dev/null
rm -rf ~/Library/Application\ Support/Electron 2>/dev/null
sleep 1

echo "Step 4: Ejecting old DMG..."
diskutil eject "/Volumes/The Claw Kit" 2>/dev/null
diskutil eject "/Volumes/QuickClaw" 2>/dev/null
sleep 1

echo ""
echo "✅ Cleanup complete!"
echo ""
echo "Next steps:"
echo "1. Open the new DMG: dist/The Claw Kit-1.0.0-arm64.dmg"
echo "2. Drag 'The Claw Kit.app' to Applications"
echo "3. Right-click → Open"
echo ""
