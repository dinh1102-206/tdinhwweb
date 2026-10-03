const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const HARDCODED_BOT_TOKEN = 'MTU1MzI0NzUyOTExNjYzMTE4MQ.GFQ4lm.aIoitQbNHXt-vhEWcgio2Tr0aBFpxYu-0gW0s0';
const CONFIG_PATH = path.join(__dirname, '..', 'data', 'bot_vr.json');

const firebaseService = require('./firebaseService');

class BotVrRunner {
  constructor() {
    this.ws = null;
    this.token = HARDCODED_BOT_TOKEN;
    this.status = 'online'; // 'online' | 'idle' | 'dnd'
    this.customText = 'Discord VR Meta Quest 3';
    this.state = 'idle'; // 'idle' | 'connecting' | 'online' | 'error' | 'stopped'
    this.botInfo = null; // { id, username, avatar }
    this.heartbeatTimer = null;
    this.seq = null;
    this.lastError = '';
    this.autoStart = true;

    // Tự động tải cấu hình đã lưu từ file database & Cloud Firestore
    this._loadConfig();

    // Tự động kết nối bot nếu được bật
    if (this.autoStart && this.token) {
      setTimeout(() => {
        try {
          this.start(this.token, { status: this.status, customText: this.customText });
          console.log('[BOT VR] Đã tự động kết nối Bot VR Gateway bằng token lưu cứng!');
        } catch (e) {
          console.error('[BOT VR] Lỗi tự động khởi chạy:', e.message);
        }
      }, 1500);
    }
  }

  async _loadConfig() {
    // 1. Đọc từ local file trước
    try {
      if (fs.existsSync(CONFIG_PATH)) {
        const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
        const data = JSON.parse(raw);
        if (data.token) this.token = data.token;
        if (data.status) this.status = data.status;
        if (data.customText) this.customText = data.customText;
        if (data.autoStart !== undefined) this.autoStart = Boolean(data.autoStart);
      }
    } catch (err) {
      console.error('[BOT VR] Không thể đọc bot_vr.json:', err.message);
      this.token = HARDCODED_BOT_TOKEN;
    }

    // 2. Kéo dữ liệu mới nhất từ Cloud Firestore (nếu có)
    if (firebaseService.isFirebaseEnabled()) {
      try {
        const cloudConfig = await firebaseService.getBotVrConfig();
        if (cloudConfig) {
          if (cloudConfig.token) this.token = cloudConfig.token;
          if (cloudConfig.status) this.status = cloudConfig.status;
          if (cloudConfig.customText) this.customText = cloudConfig.customText;
          if (cloudConfig.autoStart !== undefined) this.autoStart = Boolean(cloudConfig.autoStart);
          // Ghi lại local cache
          const dir = path.dirname(CONFIG_PATH);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(CONFIG_PATH, JSON.stringify({
            token: this.token || HARDCODED_BOT_TOKEN,
            status: this.status,
            customText: this.customText,
            autoStart: this.autoStart,
            updatedAt: new Date().toISOString()
          }, null, 2));
        } else {
          // Đẩy config hiện tại lên Firestore
          this._saveConfig();
        }
      } catch (e) {
        console.error('[BOT VR] Lỗi kéo config từ Firestore:', e.message);
      }
    }
  }

  _saveConfig() {
    const configPayload = {
      token: this.token || HARDCODED_BOT_TOKEN,
      status: this.status,
      customText: this.customText,
      autoStart: this.autoStart,
      updatedAt: new Date().toISOString()
    };

    // 1. Ghi local file
    try {
      const dir = path.dirname(CONFIG_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(configPayload, null, 2));
    } catch (err) {
      console.error('[BOT VR] Lỗi ghi bot_vr.json:', err.message);
    }

    // 2. Đồng bộ lên Cloud Firestore vĩnh viễn
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.saveBotVrConfig(configPayload).catch(console.error);
    }
  }

  start(token, options = {}) {
    this.stop();
    const cleanToken = String(token || this.token || HARDCODED_BOT_TOKEN).replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    this.token = cleanToken || HARDCODED_BOT_TOKEN;
    if (!this.token) throw new Error('Vui lòng nhập Bot Token Discord hợp lệ!');

    if (options.status) this.status = options.status;
    if (options.customText !== undefined) this.customText = options.customText;
    this.autoStart = true;
    this.state = 'connecting';
    this.lastError = '';

    // Lưu ngay vào file data/bot_vr.json
    this._saveConfig();

    this._connect(options.intents || 513);
  }

  stop() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    this.state = 'stopped';
    this.autoStart = false;
    this._saveConfig();
  }

  updatePresence(status, customText) {
    if (status) this.status = status;
    if (customText !== undefined) this.customText = customText;
    this._saveConfig();

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const presencePayload = {
        op: 3,
        d: {
          status: this.status || 'online',
          since: 0,
          activities: this.customText ? [
            {
              name: String(this.customText).slice(0, 128),
              type: 0,
              created_at: Date.now()
            }
          ] : [],
          afk: false
        }
      };
      this.ws.send(JSON.stringify(presencePayload));
    }
  }

  _connect(intents = 513) {
    const ws = new WebSocket('wss://gateway.discord.gg/?v=9&encoding=json');
    this.ws = ws;

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch { return; }
      const { op, t, d, s } = msg;
      if (s != null) this.seq = s;

      if (op === 10) {
        // HELLO
        const interval = d.heartbeat_interval || 41250;
        this.heartbeatTimer = setInterval(() => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ op: 1, d: this.seq }));
          }
        }, interval);

        // IDENTIFY - Chuẩn xác theo cấu trúc gateway VR cho Bot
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
            },
            compress: false,
            large_threshold: 250,
            intents: intents,
            presence: {
              status: this.status || 'online',
              since: 0,
              activities: this.customText ? [
                {
                  name: String(this.customText).slice(0, 128),
                  type: 0,
                  created_at: Date.now()
                }
              ] : [],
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
        console.log(`[BOT VR] Đã online thành công bot: ${u.username} (${u.id})`);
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
        setTimeout(() => this._connect(0), 1000);
      } else if (this.state === 'online' || this.state === 'connecting') {
        this.state = 'connecting';
        setTimeout(() => this._connect(intents), 3000);
      }
    });

    ws.on('error', (err) => {
      this.lastError = err.message;
    });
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
}

module.exports = new BotVrRunner();
