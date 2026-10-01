const WebSocket = require('ws');

class BotVrRunner {
  constructor() {
    this.ws = null;
    this.token = '';
    this.status = 'online'; // 'online' | 'idle' | 'dnd'
    this.customText = 'Discord VR Bot';
    this.state = 'idle'; // 'idle' | 'connecting' | 'online' | 'error' | 'stopped'
    this.botInfo = null; // { id, username, avatar }
    this.heartbeatTimer = null;
    this.seq = null;
    this.lastError = '';
  }

  start(token, options = {}) {
    this.stop();
    this.token = String(token || '').replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    if (!this.token) throw new Error('Vui lòng nhập Bot Token Discord hợp lệ!');

    if (options.status) this.status = options.status;
    if (options.customText !== undefined) this.customText = options.customText;
    this.state = 'connecting';
    this.lastError = '';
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
  }

  updatePresence(status, customText) {
    if (status) this.status = status;
    if (customText !== undefined) this.customText = customText;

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
        // Lỗi thiếu Privileged Intents -> Tự động chuyển về Basic Intents (0)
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
