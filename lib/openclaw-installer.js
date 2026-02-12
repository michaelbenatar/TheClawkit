const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const https = require('https');
const { app } = require('electron');
const { promisify } = require('util');
const execPromise = promisify(exec);

class OpenClawInstaller {
  constructor() {
    this.dataDir = path.join(app.getPath('userData'), 'openclaw');
    this.binDir = path.join(this.dataDir, 'bin');
    this.versionFile = path.join(this.dataDir, 'version.txt');
    this.latestVersion = null;
  }

  async initialize() {
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.mkdir(this.binDir, { recursive: true });
  }

  /**
   * Check if OpenClaw is installed and available
   */
  async isInstalled() {
    try {
      // Check if openclaw command works globally
      await execPromise('openclaw --version');
      return { installed: true, location: 'global', version: await this.getGlobalVersion() };
    } catch {
      // Check if bundled version exists
      const bundledPath = this.getBundledPath();
      try {
        await fs.access(bundledPath);
        return { installed: true, location: 'bundled', path: bundledPath, version: await this.getBundledVersion() };
      } catch {
        return { installed: false };
      }
    }
  }

  /**
   * Get path to bundled OpenClaw binary
   */
  getBundledPath() {
    const platform = process.platform;
    if (platform === 'win32') {
      return path.join(this.binDir, 'openclaw.exe');
    }
    return path.join(this.binDir, 'openclaw');
  }

  /**
   * Get global OpenClaw version
   */
  async getGlobalVersion() {
    try {
      const { stdout } = await execPromise('openclaw --version');
      return stdout.trim();
    } catch {
      return null;
    }
  }

  /**
   * Get bundled OpenClaw version
   */
  async getBundledVersion() {
    try {
      const version = await fs.readFile(this.versionFile, 'utf-8');
      return version.trim();
    } catch {
      return null;
    }
  }

  /**
   * Get latest OpenClaw version from GitHub releases
   */
  async getLatestVersion() {
    if (this.latestVersion) return this.latestVersion;

    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'api.github.com',
        path: '/repos/openclaw/openclaw/releases/latest',
        method: 'GET',
        headers: {
          'User-Agent': 'QuickClaw-Installer'
        }
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            const release = JSON.parse(data);
            this.latestVersion = {
              version: release.tag_name,
              downloadUrl: this.getDownloadUrl(release),
              releaseUrl: release.html_url
            };
            resolve(this.latestVersion);
          } catch (error) {
            reject(new Error('Failed to parse release data'));
          }
        });
      });

      req.on('error', reject);
      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });
      req.end();
    });
  }

  /**
   * Get download URL for current platform
   */
  getDownloadUrl(release) {
    const platform = process.platform;
    const arch = process.arch;
    
    let assetName;
    if (platform === 'darwin') {
      assetName = arch === 'arm64' ? 'openclaw-darwin-arm64.tar.gz' : 'openclaw-darwin-amd64.tar.gz';
    } else if (platform === 'win32') {
      assetName = 'openclaw-windows-amd64.zip';
    } else if (platform === 'linux') {
      assetName = arch === 'arm64' ? 'openclaw-linux-arm64.tar.gz' : 'openclaw-linux-amd64.tar.gz';
    }

    const asset = release.assets.find(a => a.name === assetName);
    return asset ? asset.browser_download_url : null;
  }

  /**
   * Install OpenClaw via npm
   */
  async install(progressCallback = () => {}) {
    try {
      progressCallback({ stage: 'checking', message: 'Installing OpenClaw via npm...' });

      // Install openclaw CLI globally via npm
      const { exec } = require('child_process');
      const util = require('util');
      const execPromise = util.promisify(exec);

      progressCallback({ 
        stage: 'downloading', 
        message: 'Installing OpenClaw CLI...',
        progress: 25 
      });

      // Try to install openclaw globally
      try {
        await execPromise('npm install -g openclaw');
      } catch (npmError) {
        // If global install fails, try local install in dataDir
        progressCallback({ 
          stage: 'downloading', 
          message: 'Installing locally...',
          progress: 50 
        });
        
        await execPromise('npm install openclaw', { cwd: this.dataDir });
        
        // Create symlink or wrapper script
        const localBin = path.join(this.dataDir, 'node_modules', '.bin', 'openclaw');
        const targetPath = this.getBundledPath();
        
        if (process.platform === 'win32') {
          // Windows: create a batch file wrapper
          const batContent = `@echo off\n"${localBin}.cmd" %*`;
          await fs.writeFile(targetPath + '.bat', batContent);
        } else {
          // Mac/Linux: create symlink
          try {
            await fs.unlink(targetPath).catch(() => {});
            await fs.symlink(localBin, targetPath);
            await fs.chmod(targetPath, 0o755);
          } catch (symlinkError) {
            // If symlink fails, copy the file
            const { copyFile } = require('fs').promises;
            await copyFile(localBin, targetPath);
            await fs.chmod(targetPath, 0o755);
          }
        }
      }

      progressCallback({ stage: 'verifying', message: 'Verifying installation...', progress: 75 });
      
      // Verify installation
      const checkResult = await this.isInstalled();
      if (!checkResult.installed) {
        throw new Error('Installation verification failed');
      }

      // Save version info
      const version = await this.getGlobalVersion() || await this.getBundledVersion() || 'latest';
      await fs.writeFile(this.versionFile, version);

      progressCallback({ stage: 'complete', message: 'Installation complete!', progress: 100 });

      return {
        success: true,
        version: version,
        path: checkResult.location === 'bundled' ? checkResult.path : 'openclaw'
      };
    } catch (error) {
      progressCallback({ stage: 'error', message: error.message });
      throw error;
    }
  }

  /**
   * Download file with progress tracking
   */
  downloadFile(url, dest, progressCallback) {
    return new Promise((resolve, reject) => {
      const file = require('fs').createWriteStream(dest);
      let downloadedBytes = 0;
      let totalBytes = 0;

      https.get(url, { headers: { 'User-Agent': 'QuickClaw-Installer' } }, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          // Follow redirect
          return this.downloadFile(response.headers.location, dest, progressCallback)
            .then(resolve)
            .catch(reject);
        }

        if (response.statusCode !== 200) {
          reject(new Error(`Download failed: ${response.statusCode}`));
          return;
        }

        totalBytes = parseInt(response.headers['content-length'], 10);

        response.on('data', (chunk) => {
          downloadedBytes += chunk.length;
          if (totalBytes > 0) {
            const progress = Math.round((downloadedBytes / totalBytes) * 100);
            progressCallback(progress);
          }
        });

        response.pipe(file);

        file.on('finish', () => {
          file.close();
          resolve();
        });
      }).on('error', reject);
    });
  }

  /**
   * Extract archive based on platform
   */
  async extractArchive(archivePath, destDir) {
    const { exec } = require('child_process');
    const util = require('util');
    const execPromise = util.promisify(exec);

    if (archivePath.endsWith('.tar.gz')) {
      await execPromise(`tar -xzf "${archivePath}" -C "${destDir}" --strip-components=1`);
    } else if (archivePath.endsWith('.zip')) {
      // For Windows, use PowerShell or a JS unzip library
      if (process.platform === 'win32') {
        await execPromise(`powershell -command "Expand-Archive -Path '${archivePath}' -DestinationPath '${destDir}' -Force"`);
      } else {
        await execPromise(`unzip -o "${archivePath}" -d "${destDir}"`);
      }
    }
  }

  /**
   * Update existing OpenClaw installation
   */
  async update(progressCallback = () => {}) {
    const current = await this.getBundledVersion();
    const latest = await this.getLatestVersion();

    if (!current || current !== latest.version) {
      progressCallback({ 
        stage: 'update', 
        message: `Updating from ${current || 'unknown'} to ${latest.version}...` 
      });
      return this.install(progressCallback);
    }

    return { success: true, message: 'Already up to date', version: current };
  }

  /**
   * Get the openclaw command to use (global or bundled)
   */
  async getCommand() {
    const status = await this.isInstalled();
    if (status.location === 'global') {
      return 'openclaw';
    } else if (status.location === 'bundled') {
      return status.path;
    }
    return null;
  }
}

module.exports = OpenClawInstaller;
