const { app, BrowserWindow, Tray, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const OllamaManager = require('../../lib/ollama-manager');
const OpenClawManager = require('../../lib/openclaw-manager');
const OpenClawInstaller = require('../../lib/openclaw-installer');

class QuickClaw {
  constructor() {
    this.mainWindow = null;
    this.tray = null;
    this.ollamaManager = new OllamaManager();
    this.openclawManager = new OpenClawManager();
    this.openclawInstaller = new OpenClawInstaller();
  }

  async initialize() {
    app.whenReady().then(() => {
      this.createWindow();
      this.createTray();
      this.setupIPC();
      this.checkFirstRun();
    });

    app.on('window-all-closed', () => {
      // Keep app running in tray on macOS
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow();
      }
    });
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js')
      },
      title: 'The Claw Kit 🦞 - Mission Control',
      show: false
    });

    this.mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow.show();
    });

    // Handle window close - hide instead of quit
    this.mainWindow.on('close', (event) => {
      if (!app.isQuitting) {
        event.preventDefault();
        this.mainWindow.hide();
      }
    });
  }

  createTray() {
    // Use a simple colored square as placeholder icon
    const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
    this.tray = new Tray(iconPath);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show Dashboard',
        click: () => {
          this.mainWindow.show();
        }
      },
      { type: 'separator' },
      {
        label: 'Ollama Status',
        submenu: [
          {
            label: 'Start Ollama',
            click: async () => {
              await this.ollamaManager.start();
            }
          },
          {
            label: 'Stop Ollama',
            click: async () => {
              await this.ollamaManager.stop();
            }
          },
          {
            label: 'Download Models',
            click: () => {
              this.mainWindow.show();
              this.mainWindow.webContents.send('navigate', '/models');
            }
          }
        ]
      },
      {
        label: 'OpenClaw',
        submenu: [
          {
            label: 'Start Agent',
            click: async () => {
              await this.openclawManager.start();
            }
          },
          {
            label: 'Stop Agent',
            click: async () => {
              await this.openclawManager.stop();
            }
          },
          { type: 'separator' },
          {
            label: 'Show Setup Instructions',
            click: () => {
              this.showSetupInstructions();
            }
          }
        ]
      },
      { type: 'separator' },
      {
        label: 'Quit QuickClaw',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);

    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip('🦞 The Claw Kit - Your AI Agent');

    this.tray.on('click', () => {
      this.mainWindow.show();
    });
  }

  setupIPC() {
    // Ollama IPC handlers
    ipcMain.handle('ollama:status', async () => {
      return await this.ollamaManager.getStatus();
    });

    ipcMain.handle('ollama:start', async () => {
      return await this.ollamaManager.start();
    });

    ipcMain.handle('ollama:stop', async () => {
      return await this.ollamaManager.stop();
    });

    ipcMain.handle('ollama:download-model', async (event, modelName) => {
      return await this.ollamaManager.downloadModel(modelName);
    });

    ipcMain.handle('ollama:list-models', async () => {
      return await this.ollamaManager.listModels();
    });

    // OpenClaw IPC handlers
    ipcMain.handle('openclaw:status', async () => {
      return await this.openclawManager.getStatus();
    });

    ipcMain.handle('openclaw:start', async () => {
      return await this.openclawManager.start();
    });

    ipcMain.handle('openclaw:stop', async () => {
      return await this.openclawManager.stop();
    });

    ipcMain.handle('openclaw:get-config', async () => {
      return await this.openclawManager.getConfig();
    });

    ipcMain.handle('openclaw:update-config', async (event, config) => {
      return await this.openclawManager.updateConfig(config);
    });

    // QR code pairing
    ipcMain.handle('pairing:get-qr', async (platform) => {
      return await this.openclawManager.generatePairingQR(platform);
    });

    // OpenClaw Installer IPC handlers
    ipcMain.handle('installer:check-openclaw', async () => {
      return await this.openclawInstaller.isInstalled();
    });

    ipcMain.handle('installer:install-openclaw', async () => {
      try {
        await this.openclawInstaller.initialize();
        const result = await this.openclawInstaller.install((progress) => {
          this.mainWindow.webContents.send('install-status', progress);
        });
        
        // Update manager to use newly installed version
        const cmd = await this.openclawInstaller.getCommand();
        await this.openclawManager.setBundledPath(cmd);
        
        return { success: true, ...result };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });

    ipcMain.handle('installer:get-latest-version', async () => {
      try {
        return await this.openclawInstaller.getLatestVersion();
      } catch (error) {
        return { error: error.message };
      }
    });
  }

  showSetupInstructions() {
    // Always show setup instructions when manually triggered
    const { shell } = require('electron');
    dialog.showMessageBox(this.mainWindow, {
      type: 'info',
      title: 'The Claw Kit Setup 🦞',
      message: 'OpenClaw Installation Required',
      detail: 'To use The Claw Kit, you need to install OpenClaw CLI first.\n\n' +
              '⚡️ Quick Install (30 seconds):\n\n' +
              '1. Open Terminal\n' +
              '2. Run: npm install -g openclaw\n' +
              '3. Restart The Claw Kit\n\n' +
              'Or visit https://openclaw.ai for other installation methods.\n\n' +
              'Already installed? Check that openclaw command works in Terminal.',
      buttons: ['Open Terminal', 'Visit Website', 'Close'],
      defaultId: 0
    }).then((result) => {
      if (result.response === 0) {
        // Open Terminal
        const { exec } = require('child_process');
        exec('open -a Terminal');
      } else if (result.response === 1) {
        // Open website
        shell.openExternal('https://openclaw.ai');
      }
    });
  }

  async checkFirstRun() {
    // Check OpenClaw installation first
    const openclawStatus = await this.openclawInstaller.isInstalled();
    
    if (!openclawStatus.installed) {
      // OpenClaw not installed - show friendly setup message on first launch
      this.showSetupInstructions();
      // Don't return - let it continue
    } else {
      // OpenClaw is installed, use it
      const cmd = await this.openclawInstaller.getCommand();
      await this.openclawManager.setBundledPath(cmd);
    }

    // Check if Ollama is installed
    const ollamaInstalled = await this.ollamaManager.checkInstalled();
    if (!ollamaInstalled) {
      this.mainWindow.webContents.send('install-status', { 
        stage: 'checking', 
        message: 'Installing Ollama...' 
      });
      await this.ollamaManager.initialize();
    }

    // Show setup wizard for configuration
    const isFirstRun = await this.openclawManager.isFirstRun();
    if (isFirstRun) {
      this.mainWindow.webContents.send('show-setup-wizard');
    }
  }
}

// Start the app
const quickclaw = new QuickClaw();
quickclaw.initialize();
