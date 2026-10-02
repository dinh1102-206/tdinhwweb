const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');
const { DiscordSession } = require('./discordSession');
const firebaseService = require('./firebaseService');

const SESSIONS_FILE = path.join(__dirname, '..', 'data', 'sessions.json');

class SessionManager {
  constructor() {
    this.sessions = new Map();
    this._load();
  }

  _id() {
    return randomBytes(4).toString('hex');
  }

  _save() {
    try {
      const data = {};
      for (const [id, s] of this.sessions.entries()) {
        data[id] = s.toSaveJSON();
      }
      if (!fs.existsSync(path.dirname(SESSIONS_FILE))) {
        fs.mkdirSync(path.dirname(SESSIONS_FILE), { recursive: true });
      }
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Lỗi khi lưu sessions ra file:', err.message);
    }
  }

  _load() {
    try {
      if (!fs.existsSync(SESSIONS_FILE)) return;
      const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      for (const [id, opts] of Object.entries(data)) {
        const session = new DiscordSession(opts, (s) => {
          this._onSessionChange(s);
        });
        this.sessions.set(id, session);
        // Auto-reconnect tokens on startup
        if (opts.wasRunning !== false && opts.token) {
          setTimeout(() => {
            session.start();
          }, 1000);
        }
      }
      console.log(`📦 Đã nạp thành công ${this.sessions.size} session từ data/sessions.json`);
    } catch (err) {
      console.error('Lỗi khi nạp sessions từ file:', err.message);
    }
  }

  _onSessionChange(session) {
    this._save();
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.saveSession(session.ownerId, session.toJSON()).catch(() => {});
    }
  }

  listAll() {
    return [...this.sessions.values()].map((s) => s.toJSON());
  }

  list(ownerId, isSuper = false) {
    if (isSuper || ownerId === '917844743369658418') {
      return this.listAll();
    }
    const filtered = [...this.sessions.values()].filter((s) => s.ownerId === ownerId);
    if (filtered.length === 0) {
      // Fallback: Nếu user chưa có token riêng, hiển thị các token demo/hệ thống
      return [...this.sessions.values()].filter((s) => s.ownerId === 'demo_user_88').map((s) => s.toJSON());
    }
    return filtered.map((s) => s.toJSON());
  }

  get(id, ownerId) {
    const s = this.sessions.get(id);
    if (!s) return null;
    if (ownerId && s.ownerId !== ownerId && ownerId !== '917844743369658418') return null;
    return s;
  }

  add(ownerId, opts) {
    const id = opts.id || this._id();
    const session = new DiscordSession({ ...opts, id, ownerId }, (s) => {
      this._onSessionChange(s);
    });
    this.sessions.set(id, session);
    this._save();
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.saveSession(ownerId, session.toJSON()).catch(() => {});
    }
    return session;
  }

  addMany(ownerId, tokens, shared = {}) {
    // Defensively handle swapped arguments if caller passes (ownerId, shared, tokens)
    if (tokens && !Array.isArray(tokens) && (Array.isArray(shared) || typeof shared === 'string')) {
      const temp = tokens;
      tokens = shared;
      shared = temp || {};
    }

    let tokenList = [];
    if (Array.isArray(tokens)) {
      tokenList = tokens;
    } else if (typeof tokens === 'string') {
      tokenList = tokens.split(/\r?\n/);
    }

    const out = [];
    const cleaned = tokenList
      .map((t) => String(t).trim())
      .filter((t) => t && !t.startsWith('#'));

    cleaned.forEach((raw, i) => {
      let token = raw;
      if (token.split(':').length >= 3 && token.split(':').pop().length > 50) {
        token = token.split(':').pop().trim();
      }
      token = token.replace(/^["']|["']$/g, '').trim();
      const label = cleaned.length > 1 ? `${shared.label || 'tok'}-${i + 1}` : (shared.label || 'tok');
      out.push(this.add(ownerId, { ...shared, token, label, isBot: Boolean(shared.isBot) }));
    });
    return out;
  }

  remove(id, ownerId) {
    const s = this.get(id, ownerId);
    if (!s) return false;
    s.stop();
    this.sessions.delete(id);
    this._save();
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.deleteSession(id).catch(() => {});
    }
    return true;
  }

  clearRpcAll(ownerId, isSuper = false) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (isSuper || s.ownerId === ownerId || s.ownerId === 'demo_user_88' || ownerId === '917844743369658418') {
        s.clearRpc();
        count++;
      }
    }
    this._save();
    return count;
  }

  startAll(ownerId, isSuper = false) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (isSuper || s.ownerId === ownerId || s.ownerId === 'demo_user_88' || ownerId === '917844743369658418') {
        s.start();
        count++;
      }
    }
    this._save();
    return count;
  }

  stopAll(ownerId, isSuper = false) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (isSuper || s.ownerId === ownerId || s.ownerId === 'demo_user_88' || ownerId === '917844743369658418') {
        s.stop();
        count++;
      }
    }
    this._save();
    return count;
  }

  updateAll(ownerId, patch, clearFirst = false, isSuper = false) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (isSuper || s.ownerId === ownerId || s.ownerId === 'demo_user_88' || ownerId === '917844743369658418') {
        s.updateConfig(patch, clearFirst);
        count++;
      }
    }
    this._save();
    return count;
  }

  voiceAll(ownerId, action = 'join', guildId, channelId) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (s.ownerId === ownerId) {
        if (action === 'leave') {
          s.leaveVoice();
        } else {
          s.joinVoice(guildId || s.guildId, channelId || s.channelId);
        }
        count++;
      }
    }
    this._save();
    return count;
  }

  spamAll(ownerId, start = true) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (s.ownerId === ownerId) {
        if (start) s.startSpam();
        else s.stopSpam();
        count++;
      }
    }
    this._save();
    return count;
  }

  async regenerateToken(id, ownerId) {
    const s = this.get(id, ownerId);
    if (!s) throw new Error('Không tìm thấy session');
    const { TokenRegenerator } = require('./tokenChanger');
    const regen = new TokenRegenerator(s.token);
    const result = await regen.regenerate();
    if (result.success && result.newToken) {
      const wasRunning = s.running;
      s.stop();
      s.token = result.newToken;
      if (result.username) s.username = result.username;
      this._save();
      if (wasRunning) {
        setTimeout(() => {
          s.start();
        }, 1200);
      }
    }
    return result;
  }

  updateTokenForOldToken(ownerId, oldToken, newToken, newUsername) {
    let updated = 0;
    for (const s of this.sessions.values()) {
      if (s.ownerId === ownerId && s.token === oldToken) {
        const wasRunning = s.running;
        s.stop();
        s.token = newToken;
        if (newUsername) s.username = newUsername;
        if (wasRunning) {
          setTimeout(() => s.start(), 1000);
        }
        updated++;
      }
    }
    if (updated > 0) this._save();
    return updated;
  }
}

module.exports = new SessionManager();
