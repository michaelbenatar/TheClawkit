const { contextBridge, ipcRenderer } = require('electron');

// Expose safe API to renderer process
contextBridge.exposeInMainWorld('quickclaw', {
  // Ollama API
  ollama: {
    getStatus: () => ipcRenderer.invoke('ollama:status'),
    start: () => ipcRenderer.invoke('ollama:start'),
    stop: () => ipcRenderer.invoke('ollama:stop'),
    downloadModel: (modelName) => ipcRenderer.invoke('ollama:download-model', modelName),
    listModels: () => ipcRenderer.invoke('ollama:list-models')
  },

  // OpenClaw API
  openclaw: {
    getStatus: () => ipcRenderer.invoke('openclaw:status'),
    start: () => ipcRenderer.invoke('openclaw:start'),
    stop: () => ipcRenderer.invoke('openclaw:stop'),
    getConfig: () => ipcRenderer.invoke('openclaw:get-config'),
    updateConfig: (config) => ipcRenderer.invoke('openclaw:update-config', config)
  },

  // Pairing API
  pairing: {
    getQR: (platform) => ipcRenderer.invoke('pairing:get-qr', platform)
  },

  // Installer API
  installer: {
    checkOpenClaw: () => ipcRenderer.invoke('installer:check-openclaw'),
    installOpenClaw: () => ipcRenderer.invoke('installer:install-openclaw'),
    getLatestVersion: () => ipcRenderer.invoke('installer:get-latest-version')
  },

  // Event listeners
  on: (channel, callback) => {
    const validChannels = ['navigate', 'show-setup-wizard', 'install-status'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  off: (channel, callback) => {
    const validChannels = ['navigate', 'show-setup-wizard', 'install-status'];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback);
    }
  }
});
