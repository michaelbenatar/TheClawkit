// The Claw Kit Dashboard App
console.log('🦞 The Claw Kit - Starting...');

// Check if quickclaw API is available
if (!window.quickclaw) {
  console.error('❌ QuickClaw API not available!');
  document.getElementById('root').innerHTML = `
    <div style="text-align: center; padding: 40px; color: white;">
      <h1>⚠️ Error Loading The Claw Kit</h1>
      <p>The dashboard failed to initialize.</p>
      <p>Please restart the app or contact support.</p>
    </div>
  `;
}

const { quickclaw } = window;

class Dashboard {
  constructor() {
    this.state = {
      currentView: 'overview',
      ollamaStatus: null,
      openclawStatus: null,
      models: [],
      loading: true,
      installProgress: null
    };
    console.log('✓ Dashboard initialized');
    this.init();
  }

  async init() {
    await this.loadStatus();
    this.render();
    
    // Listen for navigation events
    quickclaw.on('navigate', (route) => {
      this.navigate(route);
    });

    quickclaw.on('show-setup-wizard', () => {
      this.navigate('setup');
    });

    // Listen for installation progress
    quickclaw.on('install-status', (progress) => {
      this.state.installProgress = progress;
      this.render();
    });

    // Auto-refresh status every 5 seconds
    setInterval(() => this.loadStatus(), 5000);
  }

  async loadStatus() {
    try {
      // Add 5 second timeout
      const timeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Status check timeout')), 5000)
      );

      const statusPromise = Promise.all([
        quickclaw.ollama.getStatus(),
        quickclaw.openclaw.getStatus()
      ]);

      const [ollama, openclaw] = await Promise.race([statusPromise, timeout]);

      this.state.ollamaStatus = ollama;
      this.state.openclawStatus = openclaw;
      this.state.models = ollama.models || [];
      this.state.loading = false;
      
      this.render();
    } catch (error) {
      console.error('Failed to load status:', error);
      // Show dashboard anyway with placeholder data
      this.state.ollamaStatus = { running: false, error: error.message };
      this.state.openclawStatus = { running: false, error: error.message };
      this.state.loading = false;
      this.render();
    }
  }

  navigate(view) {
    this.state.currentView = view;
    this.render();
  }

  async startOllama() {
    const result = await quickclaw.ollama.start();
    console.log(result);
    await this.loadStatus();
  }

  async stopOllama() {
    const result = await quickclaw.ollama.stop();
    console.log(result);
    await this.loadStatus();
  }

  async startOpenClaw() {
    const result = await quickclaw.openclaw.start();
    console.log(result);
    await this.loadStatus();
  }

  async stopOpenClaw() {
    const result = await quickclaw.openclaw.stop();
    console.log(result);
    await this.loadStatus();
  }

  async downloadModel(modelName) {
    const result = await quickclaw.ollama.downloadModel(modelName);
    console.log(result);
    await this.loadStatus();
  }

  renderSidebar() {
    return `
      <div class="sidebar">
        <h2>🦞 The Claw Kit</h2>
        <nav>
          <div class="nav-item ${this.state.currentView === 'overview' ? 'active' : ''}" 
               onclick="dashboard.navigate('overview')">
            📊 Overview
          </div>
          <div class="nav-item ${this.state.currentView === 'models' ? 'active' : ''}"
               onclick="dashboard.navigate('models')">
            🧠 Models
          </div>
          <div class="nav-item ${this.state.currentView === 'pairing' ? 'active' : ''}"
               onclick="dashboard.navigate('pairing')">
            📱 Pairing
          </div>
          <div class="nav-item ${this.state.currentView === 'skills' ? 'active' : ''}"
               onclick="dashboard.navigate('skills')">
            ⚡ Skills
          </div>
          <div class="nav-item ${this.state.currentView === 'settings' ? 'active' : ''}"
               onclick="dashboard.navigate('settings')">
            ⚙️ Settings
          </div>
        </nav>
      </div>
    `;
  }

  renderInstallProgress() {
    const progress = this.state.installProgress;
    if (!progress) return '';

    const isError = progress.stage === 'error';
    const isComplete = progress.stage === 'complete';
    const progressWidth = progress.progress || 0;

    return `
      <div class="progress-container ${isError ? 'error' : ''}">
        <div class="progress-text">${isError ? '❌' : isComplete ? '✅' : '🦞'} ${progress.message}</div>
        ${!isError && !isComplete ? `
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progressWidth}%"></div>
          </div>
          <div class="progress-stage">Stage: ${progress.stage}</div>
        ` : ''}
        ${isError ? `<div style="margin-top: 10px; color: #fca5a5;">Please check your internet connection and try again.</div>` : ''}
        ${isComplete ? `<button class="button" onclick="dashboard.navigate('overview')" style="margin-top: 15px;">Continue to Dashboard →</button>` : ''}
      </div>
    `;
  }

  renderOverview() {
    const { ollamaStatus, openclawStatus } = this.state;

    return `
      <div class="header">
        <h1>Mission Control</h1>
        <p>Your AI agent command center</p>
      </div>

      <div class="cards">
        <div class="card">
          <h3>🧠 Ollama</h3>
          <div class="status">
            <span class="status-dot ${ollamaStatus?.running ? '' : 'offline'}"></span>
            <span>${ollamaStatus?.running ? 'Running' : 'Offline'}</span>
          </div>
          <p style="opacity: 0.7; margin: 12px 0;">
            ${this.state.models.length} models installed
          </p>
          ${ollamaStatus?.running 
            ? '<button class="button" onclick="dashboard.stopOllama()">Stop Ollama</button>'
            : '<button class="button" onclick="dashboard.startOllama()">Start Ollama</button>'
          }
        </div>

        <div class="card">
          <h3>🤖 OpenClaw Agent</h3>
          <div class="status">
            <span class="status-dot ${openclawStatus?.running ? '' : 'offline'}"></span>
            <span>${openclawStatus?.running ? 'Active' : 'Inactive'}</span>
          </div>
          <p style="opacity: 0.7; margin: 12px 0;">
            ${openclawStatus?.skills?.length || 0} skills enabled
          </p>
          ${openclawStatus?.running
            ? '<button class="button" onclick="dashboard.stopOpenClaw()">Stop Agent</button>'
            : '<button class="button" onclick="dashboard.startOpenClaw()">Start Agent</button>'
          }
        </div>

        <div class="card">
          <h3>📊 Memory</h3>
          <p style="margin: 12px 0;">
            ${openclawStatus?.memory?.totalFiles || 0} memory files
          </p>
          <button class="button" onclick="dashboard.navigate('memory')">View Memory</button>
        </div>

        <div class="card">
          <h3>⚡ Quick Actions</h3>
          <button class="button" style="margin: 8px 0; width: 100%;" 
                  onclick="dashboard.navigate('pairing')">
            Pair Messenger
          </button>
          <button class="button" style="width: 100%;" 
                  onclick="dashboard.navigate('skills')">
            Install Skills
          </button>
        </div>
      </div>
    `;
  }

  renderModels() {
    const recommendedModels = [
      { name: 'qwen2.5:14b', size: '9GB', description: 'Recommended - Great balance' },
      { name: 'qwen2.5:32b', size: '19GB', description: 'Best quality - Larger' },
      { name: 'llama3.2:latest', size: '2GB', description: 'Fast - Lightweight' }
    ];

    return `
      <div class="header">
        <h1>AI Models</h1>
        <p>Download and manage AI models for your agent</p>
      </div>

      <div class="card">
        <h3>Installed Models</h3>
        <div class="model-list">
          ${this.state.models.length > 0
            ? this.state.models.map(m => `
                <div class="model-item">
                  <div>
                    <strong>${m.name}</strong>
                    <p style="opacity: 0.7; font-size: 12px;">${m.size || 'Unknown size'}</p>
                  </div>
                </div>
              `).join('')
            : '<p style="opacity: 0.7;">No models installed yet</p>'
          }
        </div>
      </div>

      <div class="card" style="margin-top: 20px;">
        <h3>Recommended Models</h3>
        <div class="model-list">
          ${recommendedModels.map(m => {
            const isInstalled = this.state.models.some(installed => installed.name === m.name);
            return `
              <div class="model-item">
                <div>
                  <strong>${m.name}</strong>
                  <p style="opacity: 0.7; font-size: 12px;">${m.size} - ${m.description}</p>
                </div>
                ${isInstalled
                  ? '<span style="color: #10b981;">✓ Installed</span>'
                  : `<button class="button" onclick="dashboard.downloadModel('${m.name}')">Download</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  async renderPairing() {
    return `
      <div class="header">
        <h1>Pair Messenger</h1>
        <p>Connect your Telegram or WhatsApp</p>
      </div>

      <div class="cards">
        <div class="card">
          <div class="qr-container">
            <h3>📱 Telegram</h3>
            <div id="telegram-qr" class="qr-code">
              <div class="loading">
                <div class="spinner"></div>
                <p style="margin-top: 12px; color: #333;">Generating QR code...</p>
              </div>
            </div>
            <p style="opacity: 0.8; text-align: center;">
              Scan with Telegram to pair your agent
            </p>
          </div>
        </div>

        <div class="card">
          <div class="qr-container">
            <h3>💬 WhatsApp</h3>
            <div id="whatsapp-qr" class="qr-code">
              <div class="loading">
                <div class="spinner"></div>
                <p style="margin-top: 12px; color: #333;">Generating QR code...</p>
              </div>
            </div>
            <p style="opacity: 0.8; text-align: center;">
              Scan with WhatsApp to pair your agent
            </p>
          </div>
        </div>
      </div>
    `;
  }

  renderSkills() {
    const availableSkills = [
      { name: 'web-search', description: 'Search the web with Brave' },
      { name: 'email', description: 'Send and read emails' },
      { name: 'calendar', description: 'Manage your calendar' },
      { name: 'twitter', description: 'Post and read tweets' }
    ];

    return `
      <div class="header">
        <h1>Skills Hub</h1>
        <p>Extend your agent with new capabilities</p>
      </div>

      <div class="card">
        <h3>Available Skills</h3>
        <div class="model-list">
          ${availableSkills.map(skill => {
            const isInstalled = this.state.openclawStatus?.skills?.includes(skill.name);
            return `
              <div class="model-item">
                <div>
                  <strong>${skill.name}</strong>
                  <p style="opacity: 0.7; font-size: 12px;">${skill.description}</p>
                </div>
                ${isInstalled
                  ? '<span style="color: #10b981;">✓ Installed</span>'
                  : '<button class="button">Install</button>'
                }
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  renderSettings() {
    return `
      <div class="header">
        <h1>Settings</h1>
        <p>Configure your QuickClaw installation</p>
      </div>

      <div class="card">
        <h3>Ollama</h3>
        <p style="opacity: 0.7; margin: 12px 0;">
          Path: ${this.state.ollamaStatus?.path || 'Not installed'}
        </p>
        <p style="opacity: 0.7;">
          Data: ${this.state.ollamaStatus?.dataDir || 'N/A'}
        </p>
      </div>

      <div class="card" style="margin-top: 20px;">
        <h3>OpenClaw</h3>
        <p style="opacity: 0.7; margin: 12px 0;">
          Data: ${this.state.openclawStatus?.dataDir || 'N/A'}
        </p>
      </div>
    `;
  }

  render() {
    const root = document.getElementById('root');

    // Show installation progress if active
    if (this.state.installProgress && this.state.installProgress.stage !== 'complete') {
      root.innerHTML = `
        <div style="max-width: 600px; margin: 0 auto; padding: 40px;">
          <div style="text-align: center; margin-bottom: 40px;">
            <div style="font-size: 80px; margin-bottom: 20px;">🦞</div>
            <h1 style="font-size: 36px; margin-bottom: 10px;">The Claw Kit</h1>
            <p style="opacity: 0.8;">Setting up your AI agent...</p>
          </div>
          ${this.renderInstallProgress()}
        </div>
      `;
      return;
    }

    if (this.state.loading) {
      root.innerHTML = `
        <div class="loading">
          <div class="spinner"></div>
          <p style="margin-top: 12px;">Loading The Claw Kit...</p>
        </div>
      `;
      return;
    }

    let mainContent = '';
    switch (this.state.currentView) {
      case 'overview':
        mainContent = this.renderOverview();
        break;
      case 'models':
        mainContent = this.renderModels();
        break;
      case 'pairing':
        mainContent = this.renderPairing();
        break;
      case 'skills':
        mainContent = this.renderSkills();
        break;
      case 'settings':
        mainContent = this.renderSettings();
        break;
      default:
        mainContent = this.renderOverview();
    }

    root.innerHTML = `
      <div class="dashboard">
        ${this.renderSidebar()}
        <div class="main-content">
          ${mainContent}
        </div>
      </div>
    `;

    // Load QR codes if on pairing page
    if (this.state.currentView === 'pairing') {
      this.loadQRCodes();
    }
  }

  async loadQRCodes() {
    const [telegram, whatsapp] = await Promise.all([
      quickclaw.pairing.getQR('telegram'),
      quickclaw.pairing.getQR('whatsapp')
    ]);

    const telegramEl = document.getElementById('telegram-qr');
    const whatsappEl = document.getElementById('whatsapp-qr');

    if (telegramEl) {
      telegramEl.innerHTML = `<img src="${telegram.qrCode}" alt="Telegram QR" style="width: 200px; height: 200px;">`;
    }

    if (whatsappEl) {
      whatsappEl.innerHTML = `<img src="${whatsapp.qrCode}" alt="WhatsApp QR" style="width: 200px; height: 200px;">`;
    }
  }
}

// Initialize dashboard
const dashboard = new Dashboard();
