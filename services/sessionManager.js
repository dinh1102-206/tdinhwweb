const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');
const { DiscordSession } = require('./discordSession');
const firebaseService = require('./firebaseService');
const db = require('../db');

const SESSIONS_FILE = path.join(__dirname, '..', 'data', 'sessions.json');

class SessionManager {
  constructor() {
    this.sessions = new Map();
    this._saveTimer = null;
    this._load();

    // Ghi nốt dữ liệu đang chờ khi tiến trình thoát
    process.on('exit', () => {
      if (this._saveTimer) {
        try { this._saveNow(); } catch (_) {}
      }
    });
  }

  _id() {
    return randomBytes(4).toString('hex');
  }

  /** Ghi ngay ra file (atomic: ghi file tạm rồi rename) */
  _saveNow() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    try {
      const data = {};
      for (const [id, s] of this.sessions.entries()) {
        data[id] = s.toSaveJSON();
      }
      const dir = path.dirname(SESSIONS_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const tmpPath = `${SESSIONS_FILE}.${process.pid}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2));
      fs.renameSync(tmpPath, SESSIONS_FILE);
    } catch (err) {
      console.error('Lỗi khi lưu sessions ra file:', err.message);
    }
  }

  /**
   * Ghi có gom nhóm (debounce): trạng thái session thay đổi rất thường xuyên
   * (mỗi lần _emit, mỗi vòng spam...) nên không thể ghi file đồng bộ liên tục
   * vì sẽ chặn event loop.
   */
  _save() {
    if (this._saveTimer) return;
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      this._saveNow();
    }, 1000);
    if (typeof this._saveTimer.unref === 'function') this._saveTimer.unref();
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
        // Tự động kết nối lại các token đang bật khi khởi động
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

  _isSuper(ownerId) {
    return db.isSuperOwner(ownerId);
  }

  _canAccess(session, ownerId, isSuper) {
    if (!ownerId) return true; // lời gọi nội bộ không truyền owner
    if (isSuper || this._isSuper(ownerId)) return true;
    return session.ownerId === ownerId;
  }

  listAll() {
    return [...this.sessions.values()].map((s) => s.toJSON());
  }

  /**
   * Danh sách session của một người dùng.
   * KHÔNG còn fallback trả session của 'demo_user_88' (trước đây làm rò token chéo user).
   */
  list(ownerId, isSuper = false) {
    if (isSuper || this._isSuper(ownerId)) {
      return this.listAll();
    }
    return [...this.sessions.values()]
      .filter((s) => s.ownerId === ownerId)
      .map((s) => s.toJSON());
  }

  get(id, ownerId) {
    const s = this.sessions.get(id);
    if (!s) return null;
    if (ownerId && s.ownerId !== ownerId && !this._isSuper(ownerId)) return null;
    return s;
  }

  add(ownerId, opts) {
    const id = opts.id || this._id();
    const session = new DiscordSession({ ...opts, id, ownerId }, (s) => {
      this._onSessionChange(s);
    });
    this.sessions.set(id, session);
    this._saveNow();
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.saveSession(ownerId, session.toJSON()).catch(() => {});
    }
    return session;
  }

  addMany(ownerId, tokens, shared = {}) {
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
    this._saveNow();
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.deleteSession(id).catch(() => {});
    }
    return true;
  }

  _forEachOwned(ownerId, isSuper, fn) {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (this._canAccess(s, ownerId, isSuper)) {
        fn(s);
        count++;
      }
    }
    return count;
  }

  clearRpcAll(ownerId, isSuper = false, options = {}) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => s.clearRpc(options));
    this._saveNow();
    return count;
  }

  startAll(ownerId, isSuper = false) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => s.start());
    this._saveNow();
    return count;
  }

  stopAll(ownerId, isSuper = false) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => s.stop());
    this._saveNow();
    return count;
  }

  updateAll(ownerId, patch, clearFirst = false, isSuper = false) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => s.updateConfig(patch, clearFirst));
    this._saveNow();
    return count;
  }

  voiceAll(ownerId, action = 'join', guildId, channelId, isSuper = false) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => {
      if (action === 'leave') {
        s.leaveVoice();
      } else {
        s.joinVoice(guildId || s.guildId, channelId || s.channelId);
      }
    });
    this._saveNow();
    return count;
  }

  spamAll(ownerId, start = true, isSuper = false) {
    const count = this._forEachOwned(ownerId, isSuper, (s) => {
      if (start) s.startSpam();
      else s.stopSpam();
    });
    this._saveNow();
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
      this._saveNow();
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
    if (updated > 0) this._saveNow();
    return updated;
  }
}

module.exports = new SessionManager();
