# QuickClaw Development Guide

## Project Structure

```
quickclaw/
├── src/
│   ├── main/
│   │   ├── index.js      # Main Electron process
│   │   └── preload.js    # IPC bridge (secure)
│   └── renderer/
│       ├── index.html    # Dashboard UI
│       └── app.js        # Dashboard logic
├── lib/
│   ├── ollama-manager.js    # Ollama lifecycle
│   └── openclaw-manager.js  # OpenClaw lifecycle
├── assets/               # Icons and resources
├── scripts/              # Build/dev scripts
└── dist/                 # Build output
```

## Development Workflow

### 1. Setup

```bash
npm install
node scripts/generate-icons.js
```

### 2. Run in Development

```bash
npm start
```

This will:
- Launch Electron
- Open DevTools automatically
- Enable hot reload (restart app to see changes)

### 3. Testing

Manual testing checklist:

**Ollama Manager:**
- [ ] Check Ollama installation status
- [ ] Start/stop Ollama
- [ ] Download models
- [ ] List installed models

**OpenClaw Manager:**
- [ ] Check OpenClaw status
- [ ] Start/stop agent
- [ ] Read/write config
- [ ] Memory tracking

**Dashboard UI:**
- [ ] Overview page renders
- [ ] Models page shows installed models
- [ ] Pairing page generates QR codes
- [ ] Skills page lists available skills
- [ ] Settings page shows paths

**System Tray:**
- [ ] Tray icon appears
- [ ] Menu items work
- [ ] Window hide/show
- [ ] App quit

### 4. Building

```bash
# Current platform
npm run build

# Specific platforms
npm run build:mac    # Creates .dmg
npm run build:win    # Creates .exe
npm run build:linux  # Creates .AppImage
```

## Key Components

### Main Process (`src/main/index.js`)

Responsibilities:
- Window management
- System tray
- IPC handlers
- Process lifecycle

```javascript
// IPC pattern
ipcMain.handle('ollama:start', async () => {
  return await ollamaManager.start();
});
```

### Preload Script (`src/main/preload.js`)

Secure bridge between main and renderer:

```javascript
contextBridge.exposeInMainWorld('quickclaw', {
  ollama: {
    start: () => ipcRenderer.invoke('ollama:start')
  }
});
```

### Ollama Manager (`lib/ollama-manager.js`)

Manages Ollama lifecycle:
- Download and install Ollama
- Start/stop Ollama server
- Download models
- Check status

**Key methods:**
- `initialize()` - Setup and check installation
- `start()` - Start Ollama server
- `stop()` - Stop server
- `downloadModel(name)` - Pull model
- `listModels()` - Get installed models

### OpenClaw Manager (`lib/openclaw-manager.js`)

Manages OpenClaw agent:
- Config management
- Start/stop agent
- Memory tracking
- QR code generation
- Skill installation

**Key methods:**
- `initialize()` - Setup config
- `start()` - Start OpenClaw gateway
- `stop()` - Stop agent
- `getConfig()` - Read config
- `updateConfig(updates)` - Write config
- `generatePairingQR(platform)` - Create QR code

### Dashboard (`src/renderer/app.js`)

Vanilla JS dashboard with state management:

```javascript
class Dashboard {
  state = {
    currentView: 'overview',
    ollamaStatus: null,
    openclawStatus: null
  }
  
  async loadStatus() {
    // Fetch from IPC
  }
  
  render() {
    // Update DOM
  }
}
```

## Adding Features

### New IPC Handler

1. Add handler in `src/main/index.js`:
```javascript
ipcMain.handle('feature:action', async (event, arg) => {
  return await doSomething(arg);
});
```

2. Expose in `src/main/preload.js`:
```javascript
contextBridge.exposeInMainWorld('quickclaw', {
  feature: {
    action: (arg) => ipcRenderer.invoke('feature:action', arg)
  }
});
```

3. Use in renderer `src/renderer/app.js`:
```javascript
const result = await quickclaw.feature.action(arg);
```

### New Dashboard View

1. Add navigation in `renderSidebar()`:
```javascript
<div class="nav-item" onclick="dashboard.navigate('myview')">
  🎨 My View
</div>
```

2. Add render method:
```javascript
renderMyView() {
  return `
    <div class="header">
      <h1>My View</h1>
    </div>
    <div class="cards">
      <!-- content -->
    </div>
  `;
}
```

3. Add to router in `render()`:
```javascript
case 'myview':
  mainContent = this.renderMyView();
  break;
```

## Build Configuration

### electron-builder

Configured in `package.json`:

```json
{
  "build": {
    "appId": "com.openclaw.quickclaw",
    "mac": {
      "target": ["dmg"],
      "category": "public.app-category.developer-tools"
    },
    "win": {
      "target": ["nsis"]
    },
    "linux": {
      "target": ["AppImage"]
    }
  }
}
```

### Code Signing (Production)

For Mac:
```bash
export CSC_LINK=/path/to/cert.p12
export CSC_KEY_PASSWORD=password
npm run build:mac
```

For Windows:
```bash
export CSC_LINK=/path/to/cert.pfx
export CSC_KEY_PASSWORD=password
npm run build:win
```

## Debugging

### Main Process

```javascript
// Add console logs
console.log('Debug:', data);

// Or use Chrome DevTools
# Run with --inspect
electron --inspect=5858 .
```

### Renderer Process

Open DevTools in the app:
- Mac: `Cmd+Option+I`
- Windows/Linux: `Ctrl+Shift+I`

Or add to code:
```javascript
mainWindow.webContents.openDevTools();
```

## Common Issues

### "Ollama not found"

- Ensure Ollama is installed or bundled
- Check `ollamaPath` is set correctly
- Try: `which ollama` or `where ollama`

### "Port 11434 in use"

- Stop existing Ollama: `pkill ollama`
- Or change port in config

### Build fails

- Clear cache: `rm -rf node_modules dist && npm install`
- Check Node version: `node -v` (need 18+)
- Check logs in `dist/`

### Icons not showing

- Regenerate: `node scripts/generate-icons.js`
- Check paths in `package.json` build config

## Performance

- Dashboard uses vanilla JS (no framework overhead)
- IPC calls are async
- Status polling every 5 seconds (configurable)
- Models downloaded in background

## Security

- `contextIsolation: true` - Isolate renderer
- `nodeIntegration: false` - No direct Node access
- Preload script is the only bridge
- All IPC is whitelisted

## Next Steps

Priority features to add:

1. **Auto-updater** - Use electron-updater
2. **First-run wizard** - Guided setup flow
3. **Memory viewer** - Browse agent memory files
4. **Cost tracking** - Show API usage/costs
5. **Cron manager** - Schedule agent tasks
6. **Skill installer** - Download from ClawHub
7. **Logs viewer** - Real-time logs in UI

## Resources

- [Electron Docs](https://www.electronjs.org/docs)
- [electron-builder](https://www.electron.build/)
- [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [OpenClaw Docs](https://openclaw.com/docs)

## Contributing

1. Fork the repo
2. Create a feature branch
3. Test on all platforms
4. Submit PR with screenshots

---

Happy coding! 🐾
