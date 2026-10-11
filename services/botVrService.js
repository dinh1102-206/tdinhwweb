// services/botVrService.js — Bot VR presence runner (mỗi người dùng một phiên riêng)
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'bot_vr.json');
const GATEWAY_URL = 'wss://gateway.discord.gg/?v=9&encoding=json';
const MAX_RECONNECT_ATTEMPTS = 10;

/**
 * Trước đây service này là singleton dùng chung với token bot hardcode trong source:
 * mọi user đăng nhập đều start/stop/đổi token của nhau và bot tự chạy bằng token lộ.
 * Nay mỗi ownerId có một runner riêng, token chỉ đọc từ cấu hình của chính owner đó
 * (nhập qua dashboard/Admin) hoặc từ biến môi trường, KHÔNG hardcode.
 */

function readConfigFile() {
  try {
    if (!fs.existsSync(CONFIG_PATH)) return { owners: {} };
    const data = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    if (data && data.owners && typeof data.owners === 'object') {
      return { owners: data.owners };
    }
    // Di trú từ định dạng cũ (một token dùng chung) — bỏ token cũ vì đã bị lộ.
    return { owners: {} };
  } catch (err) {
    console.error('[BOT VR] Không đọc được bot_vr.json:', err.message);
    return { owners: {} };
  }
}

function writeConfigFile(config) {
  try {
    const dir = path.dirname(CONFIG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${CONFIG_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(config, null, 2));
    fs.renameSync(tmpPath, CONFIG_PATH);
  } catch (err) {
    console.error('[BOT VR] Không ghi được bot_vr.json:', err.message);
  }
}

class BotVrRunner {
  constructor(ownerId) {
    this.ownerId = String(ownerId);
    this.ws = null;
    this.status = 'online'; // 'online' | 'idle' | 'dnd'
    this.customText = 'Discord VR Meta Quest 3';
    this.state = 'idle'; // 'idle' | 'connecting' | 'online' | 'error' | 'stopped'
    this.botInfo = null;
    this.heartbeatTimer = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.seq = null;
    this.lastError = '';
    this.token = '';
    this.autoStart = false;

    this._loadLocalConfig();
  }

  _loadLocalConfig() {
    const file = readConfigFile();
    const saved = file.owners[this.ownerId];
    if (saved) {
      this.token = String(saved.token || '');
      this.status = saved.status || this.status;
      this.customText = saved.customText !== undefined ? saved.customText : this.customText;
      this.autoStart = Boolean(saved.autoStart);
    }
    // Token bot dùng chung của hệ thống (nếu có) chỉ áp dụng cho owner được chỉ định qua env
    if (!this.token && process.env.DISCORD_BOT_TOKEN && process.env.BOT_VR_OWNER_ID === this.ownerId) {
      this.token = String(process.env.DISCORD_BOT_TOKEN).trim();
    }
  }

  _saveConfig() {
    // data/bot_vr.json đã nằm trong .gitignore và không bao giờ chứa token hardcode
    const file = readConfigFile();
    file.owners[this.ownerId] = {
      token: this.token || '',
      status: this.status,
      customText: this.customText,
      autoStart: Boolean(this.autoStart),
      updatedAt: new Date().toISOString()
    };
    writeConfigFile(file);
  }

  getStatus() {
    return {
      state: this.state,
      status: this.status,
      customText: this.customText,
      botInfo: this.botInfo,
      lastError: this.lastError,
      hasToken: Boolean(this.token),
      tokenPreview: this.token ? `${this.token.slice(0, 10)}...${this.token.slice(-6)}` : ''
    };
  }

  start(token, options = {}) {
    const cleanToken = String(token || this.token || '').replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    if (!cleanToken) {
      throw new Error('Vui lòng nhập Bot Token Discord hợp lệ!');
    }

    this.stop({ keepAutoStart: true });
    this.token = cleanToken;
    if (options.status) this.status = options.status;
    if (options.customText !== undefined) this.customText = options.customText;
    this.autoStart = true;
    this.state = 'connecting';
    this.lastError = '';
    this.reconnectAttempts = 0;
    this._saveConfig();
    this._connect(options.intents || 513);
  }

  stop(options = {}) {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
    // Huỷ timer reconnect đang chờ: trước đây thiếu bước này nên bot tự bật lại sau stop()
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    this.state = 'stopped';
    if (!options.keepAutoStart) {
      this.autoStart = false;
      this._saveConfig();
    }
  }

  updatePresence(status, customText) {
    if (status) this.status = status;
    if (customText !== undefined) this.customText = customText;
    this._saveConfig();

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        op: 3,
        d: {
          status: this.status || 'online',
          since: 0,
          activities: this.customText
            ? [{ name: String(this.customText).slice(0, 128), type: 0, created_at: Date.now() }]
            : [],
          afk: false
        }
      }));
    }
  }

  _scheduleReconnect(intents) {
    if (this.reconnectTimer) return;
    this.reconnectAttempts++;
    if (this.reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
      this.state = 'error';
      this.lastError = `Đã thử kết nối lại ${MAX_RECONNECT_ATTEMPTS} lần không thành công — đã dừng Bot VR.`;
      return;
    }
    const delay = Math.min(3000 * Math.pow(2, Math.min(this.reconnectAttempts - 1, 5)), 60000);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this._connect(intents);
    }, delay);
  }

  _connect(intents = 513) {
    if (!this.token) return;
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return; // đã có socket đang mở, không tạo thêm
    }

    const ws = new WebSocket(GATEWAY_URL);
    this.ws = ws;
    this.state = 'connecting';

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch { return; }
      const { op, t, d, s } = msg;
      if (s != null) this.seq = s;

      if (op === 10) {
        // HELLO
        const interval = d.heartbeat_interval || 41250;
        if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = setInterval(() => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ op: 1, d: this.seq }));
          }
        }, interval);
        if (typeof this.heartbeatTimer.unref === 'function') this.heartbeatTimer.unref();

        // IDENTIFY - cấu trúc gateway VR cho Bot
        const payload = {
          op: 2,
          d: {
            token: this.token,
            properties: {
              $os: '',
              $browser: 'Discord VR',
              $device: 'Discord VR',
              $referrer: '',
              $referring_domain: '',
              os: '',
              browser: 'Discord VR',
              device: 'Discord VR'
            },
            compress: false,
            large_threshold: 250,
            intents: intents,
            presence: {
              status: this.status || 'online',
              since: 0,
              activities: this.customText
                ? [{ name: String(this.customText).slice(0, 128), type: 0, created_at: Date.now() }]
                : [],
              afk: false
            }
          }
        };
        ws.send(JSON.stringify(payload));
      } else if (op === 0 && t === 'READY') {
        const u = d.user || {};
        this.botInfo = {
          id: u.id,
          username: u.username,
          avatar: u.avatar
            ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128`
            : `https://cdn.discordapp.com/embed/avatars/${Number(u.discriminator || 0) % 5}.png`
        };
        this.state = 'online';
        this.reconnectAttempts = 0;
        console.log(`[BOT VR] Owner ${this.ownerId}: bot online (${u.username})`);
      }
    });

    ws.on('close', (code) => {
      if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
      this.ws = null;

      if (code === 4004) {
        this.state = 'error';
        this.lastError = 'Bot Token không hợp lệ hoặc đã bị Reset (Close 4004)';
      } else if (code === 4014 && intents !== 0) {
        this._scheduleReconnect(0);
      } else if (this.autoStart || this.state === 'online' || this.state === 'connecting') {
        this._scheduleReconnect(intents);
      }
    });

    ws.on('error', (err) => {
      this.lastError = err.message;
    });
  }
}

// ---------------------------------------------------------------------------
// Sổ đăng ký runner theo từng owner
// ---------------------------------------------------------------------------
const runners = new Map();

function getRunner(ownerId) {
  const key = String(ownerId || '');
  if (!key) throw new Error('Thiếu ownerId cho phiên Bot VR');
  let runner = runners.get(key);
  if (!runner) {
    runner = new BotVrRunner(key);
    runners.set(key, runner);
  }
  return runner;
}

// Khởi động lại các bot đang bật (mỗi owner giữ token riêng của mình)
function autoStartSavedRunners() {
  const file = readConfigFile();
  for (const [ownerId, cfg] of Object.entries(file.owners || {})) {
    if (!cfg || !cfg.token || cfg.autoStart === false) continue;
    try {
      const runner = getRunner(ownerId);
      runner.start(cfg.token, { status: cfg.status, customText: cfg.customText });
      console.log(`[BOT VR] Tự động kết nối lại bot cho owner ${ownerId}`);
    } catch (err) {
      console.error(`[BOT VR] Không tự chạy được bot cho owner ${ownerId}:`, err.message);
    }
  }
}

module.exports = {
  getStatus: (ownerId) => getRunner(ownerId).getStatus(),
  start: (ownerId, token, options) => getRunner(ownerId).start(token, options),
  stop: (ownerId, options) => getRunner(ownerId).stop(options),
  updatePresence: (ownerId, status, customText) => getRunner(ownerId).updatePresence(status, customText),
  autoStartSavedRunners,
  _runnerCount: () => runners.size
};
