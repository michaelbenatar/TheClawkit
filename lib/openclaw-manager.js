const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const { app } = require('electron');
const QRCode = require('qrcode');

class OpenClawManager {
  constructor() {
    this.process = null;
    this.dataDir = path.join(app.getPath('userData'), 'openclaw');
    this.configPath = path.join(this.dataDir, 'config.json');
    this.initialized = false;
    this.bundledPath = null;
  }

  async setBundledPath(path) {
    this.bundledPath = path;
  }

  async initialize() {
    if (this.initialized) return;

    // Create data directory
    await fs.mkdir(this.dataDir, { recursive: true });

    // Check for existing config
    try {
      await fs.access(this.configPath);
    } catch {
      // Create default config
      await this.createDefaultConfig();
    }

    this.initialized = true;
  }

  async createDefaultConfig() {
    const defaultConfig = {
      firstRun: true,
      ollama: {
        host: 'http://127.0.0.1:11434',
        defaultModel: 'qwen2.5:14b'
      },
      telegram: {
        enabled: false,
        token: '',
        userId: ''
      },
      whatsapp: {
        enabled: false
      },
      skills: [],
      memory: {
        enabled: true,
        path: path.join(this.dataDir, 'memory')
      }
    };

    await fs.writeFile(this.configPath, JSON.stringify(defaultConfig, null, 2));
  }

  async isFirstRun() {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const config = await this.getConfig();
      return config.firstRun === true;
    } catch {
      return true;
    }
  }

  async getConfig() {
    if (!this.initialized) {
      await this.initialize();
    }

    const data = await fs.readFile(this.configPath, 'utf-8');
    return JSON.parse(data);
  }

  async updateConfig(updates) {
    const config = await this.getConfig();
    const newConfig = { ...config, ...updates };
    await fs.writeFile(this.configPath, JSON.stringify(newConfig, null, 2));
    return newConfig;
  }

  async start() {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.process) {
      return { success: false, message: 'OpenClaw is already running' };
    }

    try {
      const config = await this.getConfig();

      // Use bundled path if available, otherwise try global
      let openclawCmd = this.bundledPath || 'openclaw';
      
      // Start OpenClaw gateway
      this.process = spawn(openclawCmd, ['gateway', 'start'], {
        cwd: this.dataDir,
        env: {
          ...process.env,
          OPENCLAW_HOME: this.dataDir,
          OLLAMA_HOST: config.ollama.host
        }
      });

      this.process.stdout.on('data', (data) => {
        console.log(`OpenClaw: ${data}`);
      });

      this.process.stderr.on('data', (data) => {
        console.error(`OpenClaw Error: ${data}`);
      });

      this.process.on('close', (code) => {
        console.log(`OpenClaw exited with code ${code}`);
        this.process = null;
      });

      return { success: true, message: 'OpenClaw started successfully' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async stop() {
    if (!this.process) {
      return { success: false, message: 'OpenClaw is not running' };
    }

    this.process.kill();
    this.process = null;
    return { success: true, message: 'OpenClaw stopped' };
  }

  async getStatus() {
    const config = await this.getConfig();
    
    return {
      running: this.process !== null,
      dataDir: this.dataDir,
      config: config,
      memory: await this.getMemoryStats(),
      skills: config.skills || []
    };
  }

  async getMemoryStats() {
    try {
      const memoryDir = path.join(this.dataDir, 'memory');
      const files = await fs.readdir(memoryDir);
      return {
        totalFiles: files.length,
        path: memoryDir
      };
    } catch {
      return {
        totalFiles: 0,
        path: null
      };
    }
  }

  async generatePairingQR(platform) {
    // Generate pairing URL/code for Telegram or WhatsApp
    const config = await this.getConfig();
    
    let pairingData;
    if (platform === 'telegram') {
      // Generate Telegram bot pairing URL
      const botToken = config.telegram.token || 'YOUR_BOT_TOKEN';
      pairingData = `https://t.me/${botToken.split(':')[0]}_bot`;
    } else if (platform === 'whatsapp') {
      // Generate WhatsApp pairing code (placeholder)
      pairingData = 'whatsapp://pair?code=QUICKCLAW';
    }

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(pairingData);
    
    return {
      platform,
      url: pairingData,
      qrCode: qrCodeDataUrl
    };
  }

  async installSkill(skillName) {
    // Placeholder for ClawHub skill installation
    const config = await this.getConfig();
    
    if (!config.skills.includes(skillName)) {
      config.skills.push(skillName);
      await this.updateConfig(config);
    }

    return {
      success: true,
      message: `Skill ${skillName} installed`,
      skills: config.skills
    };
  }

  async removeSkill(skillName) {
    const config = await this.getConfig();
    config.skills = config.skills.filter(s => s !== skillName);
    await this.updateConfig(config);

    return {
      success: true,
      message: `Skill ${skillName} removed`,
      skills: config.skills
    };
  }
}

module.exports = OpenClawManager;
