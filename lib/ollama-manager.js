const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const https = require('https');
const { app } = require('electron');

class OllamaManager {
  constructor() {
    this.process = null;
    this.dataDir = path.join(app.getPath('userData'), 'ollama');
    this.ollamaPath = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    // Create data directory
    await fs.mkdir(this.dataDir, { recursive: true });

    // Check if Ollama is already installed
    const isInstalled = await this.checkInstalled();
    if (!isInstalled) {
      await this.downloadOllama();
    }

    this.initialized = true;
  }

  async checkInstalled() {
    try {
      // Check if Ollama is in PATH
      const result = await this.execPromise('which ollama');
      if (result.trim()) {
        this.ollamaPath = result.trim();
        return true;
      }
    } catch (error) {
      // Not in PATH, check bundled version
      const bundledPath = this.getBundledOllamaPath();
      try {
        await fs.access(bundledPath);
        this.ollamaPath = bundledPath;
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  getBundledOllamaPath() {
    const platform = process.platform;
    const binDir = path.join(this.dataDir, 'bin');
    
    if (platform === 'darwin') {
      return path.join(binDir, 'ollama');
    } else if (platform === 'win32') {
      return path.join(binDir, 'ollama.exe');
    } else {
      return path.join(binDir, 'ollama');
    }
  }

  async downloadOllama() {
    console.log('Downloading Ollama...');
    const platform = process.platform;
    const arch = process.arch;

    let downloadUrl;
    if (platform === 'darwin') {
      downloadUrl = 'https://ollama.com/download/ollama-darwin';
    } else if (platform === 'win32') {
      downloadUrl = 'https://ollama.com/download/OllamaSetup.exe';
    } else if (platform === 'linux') {
      // For Linux, we'll use the install script
      return await this.installOllamaLinux();
    }

    const binDir = path.join(this.dataDir, 'bin');
    await fs.mkdir(binDir, { recursive: true });

    const ollamaPath = this.getBundledOllamaPath();
    await this.downloadFile(downloadUrl, ollamaPath);

    // Make executable on Unix systems
    if (platform !== 'win32') {
      await fs.chmod(ollamaPath, 0o755);
    }

    this.ollamaPath = ollamaPath;
    console.log('Ollama downloaded successfully');
  }

  async installOllamaLinux() {
    // For Linux, run the official install script
    return new Promise((resolve, reject) => {
      exec('curl -fsSL https://ollama.com/install.sh | sh', (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          this.ollamaPath = '/usr/local/bin/ollama';
          resolve();
        }
      });
    });
  }

  async downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
      const file = require('fs').createWriteStream(dest);
      
      https.get(url, (response) => {
        // Handle redirects
        if (response.statusCode === 302 || response.statusCode === 301) {
          return this.downloadFile(response.headers.location, dest)
            .then(resolve)
            .catch(reject);
        }

        response.pipe(file);
        
        file.on('finish', () => {
          file.close();
          resolve();
        });
      }).on('error', (err) => {
        require('fs').unlink(dest, () => {});
        reject(err);
      });
    });
  }

  async start() {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.process) {
      return { success: false, message: 'Ollama is already running' };
    }

    try {
      this.process = spawn(this.ollamaPath, ['serve'], {
        env: {
          ...process.env,
          OLLAMA_HOST: '127.0.0.1:11434',
          OLLAMA_MODELS: path.join(this.dataDir, 'models')
        },
        detached: false
      });

      this.process.stdout.on('data', (data) => {
        console.log(`Ollama: ${data}`);
      });

      this.process.stderr.on('data', (data) => {
        console.error(`Ollama Error: ${data}`);
      });

      this.process.on('close', (code) => {
        console.log(`Ollama exited with code ${code}`);
        this.process = null;
      });

      // Wait a bit for Ollama to start
      await new Promise(resolve => setTimeout(resolve, 2000));

      return { success: true, message: 'Ollama started successfully' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async stop() {
    if (!this.process) {
      return { success: false, message: 'Ollama is not running' };
    }

    this.process.kill();
    this.process = null;
    return { success: true, message: 'Ollama stopped' };
  }

  async getStatus() {
    const isRunning = this.process !== null;
    const models = isRunning ? await this.listModels() : [];

    return {
      running: isRunning,
      path: this.ollamaPath,
      models: models,
      dataDir: this.dataDir
    };
  }

  async listModels() {
    try {
      const response = await fetch('http://127.0.0.1:11434/api/tags');
      const data = await response.json();
      return data.models || [];
    } catch (error) {
      return [];
    }
  }

  async downloadModel(modelName) {
    if (!this.process) {
      return { success: false, message: 'Ollama is not running' };
    }

    return new Promise((resolve, reject) => {
      const pullProcess = spawn(this.ollamaPath, ['pull', modelName]);

      let output = '';
      pullProcess.stdout.on('data', (data) => {
        output += data.toString();
        console.log(`Model download: ${data}`);
      });

      pullProcess.stderr.on('data', (data) => {
        console.error(`Model download error: ${data}`);
      });

      pullProcess.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, message: `Model ${modelName} downloaded` });
        } else {
          reject({ success: false, message: `Failed to download ${modelName}` });
        }
      });
    });
  }

  execPromise(command) {
    return new Promise((resolve, reject) => {
      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve(stdout);
        }
      });
    });
  }
}

module.exports = OllamaManager;
