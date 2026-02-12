# 🦞 The Claw Kit

**Your AI agent in a box — download, install, done.**

The Claw Kit is a desktop application that packages Ollama and OpenClaw into a powerful, easy-to-use interface. Inspired by the mighty lobster, it delivers your personal AI agent with zero configuration required.

## Features

✨ **One-Click Setup** - Download and install with no configuration
🧠 **Embedded Ollama** - Auto-downloads and manages AI models  
🎨 **Mission Control Dashboard** - Beautiful UI for managing your agent
📱 **Instant Pairing** - QR codes for Telegram/WhatsApp connection
⚡ **Skill Hub** - One-click installation of agent capabilities
🔄 **Auto-Updates** - Stay current with the latest features
💾 **System Tray** - Runs quietly in the background

## Quick Start

### For Users

1. **Download** The Claw Kit for your platform:
   - **Mac**: `QuickClaw-1.0.0.dmg`
   - **Windows**: `QuickClaw-Setup-1.0.0.exe`
   - **Linux**: `QuickClaw-1.0.0.AppImage`

2. **Double-click to install** (drag to Applications on Mac)

3. **Launch The Claw Kit** — that's it! It automatically:
   - ✅ Downloads & installs **OpenClaw** (~50MB)
   - ✅ Downloads & installs **Ollama** (~200MB)
   - ✅ Downloads **Qwen 2.5 14B** AI model (~9GB)
   - ✅ Sets up your agent workspace
   - ✅ Starts the OpenClaw gateway
   - ✅ Shows QR code for Telegram pairing

4. **Scan QR code** with Telegram → Start chatting!

**Total time from download to chatting: ~5-10 minutes** (depending on download speed)

**What you get:**
- Fully functional AI agent running locally on your machine
- System tray app (runs in background)
- Mission Control dashboard for managing everything
- Your own personal AI assistant that never sends data to the cloud

## For Developers

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenClaw CLI installed globally

### Installation

```bash
# Clone or navigate to quickclaw directory
cd quickclaw

# Install dependencies
npm install

# Run in development mode
npm start
```

### Building

Build for your current platform:

```bash
npm run build
```

Build for specific platforms:

```bash
# Mac .dmg
npm run build:mac

# Windows .exe
npm run build:win

# Linux .AppImage
npm run build:linux
```

Output will be in the `dist/` directory.

## Architecture

```
quickclaw/
├── src/
│   ├── main/          # Electron main process
│   │   ├── index.js   # App initialization, tray, IPC
│   │   └── preload.js # Secure IPC bridge
│   └── renderer/      # Dashboard UI
│       ├── index.html # Main HTML shell
│       └── app.js     # React-like dashboard
├── lib/               # Core managers
│   ├── ollama-manager.js    # Ollama download/control
│   └── openclaw-manager.js  # OpenClaw control
└── assets/            # Icons and resources
```

## Tech Stack

- **Electron** - Cross-platform desktop framework
- **Vanilla JS** - No framework overhead, fast UI
- **Node.js** - Process management for Ollama/OpenClaw
- **QRCode** - Messenger pairing
- **electron-builder** - Cross-platform builds

## Configuration

QuickClaw stores its data in:
- **Mac**: `~/Library/Application Support/quickclaw/`
- **Windows**: `%APPDATA%/quickclaw/`
- **Linux**: `~/.config/quickclaw/`

### Config Structure

```json
{
  "firstRun": true,
  "ollama": {
    "host": "http://127.0.0.1:11434",
    "defaultModel": "qwen2.5:14b"
  },
  "telegram": {
    "enabled": false,
    "token": "",
    "userId": ""
  },
  "skills": []
}
```

## Models

### Recommended Models

- **qwen2.5:14b** (9GB) - Best balance of speed and quality
- **qwen2.5:32b** (19GB) - Highest quality, slower
- **llama3.2:latest** (2GB) - Fast, lightweight

### Model Management

Models are downloaded to QuickClaw's data directory and managed via the dashboard UI.

## Pairing

### Telegram

1. Create a bot via @BotFather
2. Get your bot token
3. Open QuickClaw → Pairing
4. Scan QR code with Telegram
5. Start chatting!

### WhatsApp

1. Open QuickClaw → Pairing
2. Scan QR code with WhatsApp
3. Agent will connect automatically

## Skills

Skills extend your agent's capabilities:

- **web-search** - Search the web
- **email** - Send and read emails  
- **calendar** - Manage events
- **twitter** - Post and read tweets

Install from the Skills Hub in the dashboard.

## Development Roadmap

- [x] Electron app scaffold
- [x] System tray integration
- [x] Ollama manager
- [x] OpenClaw manager
- [x] React dashboard UI
- [x] Model downloader
- [x] QR code pairing
- [ ] Auto-updater
- [ ] First-run wizard
- [ ] Skills installer
- [ ] Memory viewer
- [ ] Cost tracking
- [ ] Cron job manager

## Troubleshooting

### Ollama won't start

- Check that port 11434 is not in use
- Try manually downloading Ollama from ollama.com
- Check logs in the data directory

### Agent not responding

- Ensure Ollama is running
- Check that models are downloaded
- Restart the agent from the dashboard

### Build errors

- Ensure all dependencies are installed: `npm install`
- Clear node_modules and reinstall
- Check Node.js version (18+ required)

## Contributing

Pull requests welcome! Please test builds on all platforms before submitting.

## License

MIT

## Credits

Built with ❤️ for the OpenClaw community

---

**Version**: 1.0.0  
**Last Updated**: Feb 2026
