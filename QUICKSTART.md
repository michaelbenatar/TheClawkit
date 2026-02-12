# QuickClaw - Quick Start Guide

Get QuickClaw running in 5 minutes! 🚀

## For Users (End-to-End)

### 1. Download QuickClaw

Coming soon - pre-built binaries for:
- macOS: `QuickClaw-1.0.0.dmg`
- Windows: `QuickClaw-Setup-1.0.0.exe`
- Linux: `QuickClaw-1.0.0.AppImage`

### 2. Install

**macOS**: 
- Open the DMG
- Drag QuickClaw to Applications
- Double-click to launch

**Windows**:
- Run the installer
- Follow setup wizard
- Launch from Start Menu

**Linux**:
- Make executable: `chmod +x QuickClaw-1.0.0.AppImage`
- Run: `./QuickClaw-1.0.0.AppImage`

### 3. First Launch

QuickClaw will automatically:
1. ✅ Check for Ollama (downloads if needed)
2. ✅ Set up workspace directory
3. ✅ Show the setup wizard

### 4. Setup Wizard

Follow the on-screen steps:

**Step 1: Choose Model**
- Recommended: `qwen2.5:14b` (9GB) - Best balance
- Alternative: `qwen2.5:32b` (19GB) - Highest quality
- Lightweight: `llama3.2` (2GB) - Fastest

**Step 2: Configure OpenClaw**
- Set your workspace location
- Enable memory tracking
- Choose default skills

**Step 3: Pair Messenger (Optional)**
- Scan QR code with Telegram
- Or scan with WhatsApp
- Start chatting!

### 5. You're Done! 🎉

QuickClaw is now running in your system tray. Click the 🐾 icon to:
- Open Mission Control
- Start/stop Ollama
- Start/stop your agent
- Manage models and skills

---

## For Developers

### Prerequisites

```bash
# Check Node.js version (need 18+)
node -v

# Install OpenClaw CLI (optional, for testing)
npm install -g @openclaw/cli
```

### Quick Setup

```bash
# Navigate to quickclaw directory
cd quickclaw

# Install dependencies
npm install

# Generate icons
node scripts/generate-icons.js

# Verify structure
node scripts/test-structure.js

# Run in development mode
npm start
```

That's it! QuickClaw should launch with DevTools open.

### Development Mode

When running `npm start`:
- App launches with DevTools
- Live reload (restart to see changes)
- Console logs visible
- No code signing required

### First Test

Try these actions in the app:

1. **Overview Page**
   - Click "Start Ollama" → Should start Ollama
   - Check status dot → Should turn green

2. **Models Page**
   - Click "Download" on qwen2.5:14b
   - Watch console for progress

3. **Pairing Page**
   - QR codes should generate
   - Verify they're valid data URLs

4. **Settings Page**
   - Check paths are correct
   - Should show your userData directory

### Making Changes

**Edit UI**:
- Modify `src/renderer/app.js`
- Restart app to see changes

**Edit Logic**:
- Modify `lib/ollama-manager.js` or `lib/openclaw-manager.js`
- Restart app to see changes

**Edit Main Process**:
- Modify `src/main/index.js`
- Restart app to see changes

### Building

```bash
# Build for your platform
npm run build

# Output will be in dist/
ls dist/
```

### Common Issues

**"Cannot find module"**
```bash
rm -rf node_modules
npm install
```

**"Icons not found"**
```bash
node scripts/generate-icons.js
```

**"Port 11434 in use"**
```bash
pkill ollama  # Kill existing Ollama
```

**"Electron won't start"**
```bash
# Clear Electron cache
rm -rf ~/Library/Application\ Support/quickclaw/
npm start
```

---

## Architecture Quick Reference

```
QuickClaw
│
├─ Main Process (Node.js)
│  ├─ Window Management
│  ├─ System Tray
│  ├─ IPC Handlers
│  └─ Process Management
│
├─ Renderer Process (Browser)
│  ├─ Dashboard UI
│  ├─ React-like State
│  └─ IPC Calls
│
└─ Managers (Business Logic)
   ├─ Ollama Manager
   │  ├─ Download/Install
   │  ├─ Start/Stop
   │  └─ Model Management
   │
   └─ OpenClaw Manager
      ├─ Config Management
      ├─ Agent Control
      └─ QR Code Generation
```

## Key Files

| File | Purpose |
|------|---------|
| `src/main/index.js` | Main Electron process |
| `src/main/preload.js` | Secure IPC bridge |
| `src/renderer/app.js` | Dashboard logic |
| `lib/ollama-manager.js` | Ollama control |
| `lib/openclaw-manager.js` | OpenClaw control |
| `package.json` | Config and build |

## API Quick Reference

### From Renderer (UI)

```javascript
// Ollama
await quickclaw.ollama.getStatus()
await quickclaw.ollama.start()
await quickclaw.ollama.stop()
await quickclaw.ollama.downloadModel('qwen2.5:14b')
await quickclaw.ollama.listModels()

// OpenClaw
await quickclaw.openclaw.getStatus()
await quickclaw.openclaw.start()
await quickclaw.openclaw.stop()
await quickclaw.openclaw.getConfig()
await quickclaw.openclaw.updateConfig({ ... })

// Pairing
await quickclaw.pairing.getQR('telegram')
await quickclaw.pairing.getQR('whatsapp')
```

## File Locations

### Development
- **Workspace**: `~/.openclaw/workspace/quickclaw/`
- **Node Modules**: `./node_modules/`
- **Build Output**: `./dist/`

### Production
- **macOS**: `~/Library/Application Support/quickclaw/`
- **Windows**: `%APPDATA%/quickclaw/`
- **Linux**: `~/.config/quickclaw/`

## Next Steps

### Users
1. Download a model
2. Pair with Telegram
3. Start chatting with your agent!

### Developers
1. Read `DEVELOPMENT.md` for detailed guide
2. Check `BUILD_CHECKLIST.md` before building
3. See `PROJECT_STATUS.md` for roadmap

## Resources

- **GitHub**: (coming soon)
- **Discord**: (coming soon)
- **Docs**: See README.md
- **Issues**: (coming soon)

## Getting Help

1. Check the troubleshooting section in README.md
2. Read DEVELOPMENT.md for technical details
3. Check console logs (DevTools)
4. Open an issue on GitHub

---

**That's it!** You're ready to use QuickClaw. Have fun! 🐾

**Found a bug?** Let us know!  
**Want a feature?** Open an issue!  
**Want to contribute?** PRs welcome!
