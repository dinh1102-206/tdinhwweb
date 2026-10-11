const WebSocket = require('ws');
const https = require('https');
const logger = require('./loggerService');

const GATEWAY = 'wss://gateway.discord.gg/?v=9&encoding=json';

// Giới hạn số lần tự kết nối lại để không spam Gateway (trước đây retry vô hạn mỗi 3s)
const MAX_RECONNECT_ATTEMPTS = 25;
const REST_TIMEOUT_MS = 15000;

/**
 * Gắn timeout cho request REST thủ công (https.request) để tránh treo socket vô hạn.
 */
function applyTimeout(req, ms = REST_TIMEOUT_MS) {
  if (!req || typeof req.setTimeout !== 'function') return req;
  req.setTimeout(ms, () => {
    try { req.destroy(new Error('Discord REST timeout')); } catch (_) {}
  });
  return req;
}

const DEVICE_PROFILES = {
  vr: { os: 'android', browser: 'Discord VR', device: 'oculus', browser_user_agent: 'Discord VR / Oculus Quest 2', os_version: '10', client_build_number: 196014 },
  desktop: { os: 'Windows', browser: 'Discord Client', device: '', browser_user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Discord/1.0.9156', os_version: '10', client_build_number: 260000 },
  mobile: { os: 'Android', browser: 'Discord Android', device: 'Android', browser_user_agent: 'Mozilla/5.0 (Linux; Android 13) Discord-Android/196014', os_version: '13', client_build_number: 196014 },
  console: { os: 'Windows', browser: 'Discord Embedded', device: 'PlayStation 5', browser_user_agent: 'Mozilla/5.0 Discord-Embedded', os_version: '10', client_build_number: 260000 },
  web: { os: 'Windows', browser: 'Chrome', device: '', browser_user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36', os_version: '10', client_build_number: 260000 },
};

function properties(profile) {
  if (profile === 'vr') {
    return {
      $os: '',
      $browser: 'Discord VR',
      $device: 'Discord VR',
      $referrer: '',
      $referring_domain: '',
      os: '',
      browser: 'Discord VR',
      device: 'Discord VR'
    };
  }
  const p = DEVICE_PROFILES[profile] || DEVICE_PROFILES.desktop;
  return {
    os: p.os, browser: p.browser, device: p.device, system_locale: 'en-US',
    browser_user_agent: p.browser_user_agent, browser_version: '1.0.9156', os_version: p.os_version,
    referrer: '', referring_domain: '', referrer_current: '', referring_domain_current: '',
    release_channel: 'stable', client_build_number: p.client_build_number, client_event_source: null, design_id: 0,
  };
}

class DiscordSession {
  constructor(opts, onChange) {
    this.id = opts.id;
    this.ownerId = opts.ownerId;
    this.rawToken = String(opts.token || '').trim();
    this.isBot = Boolean(opts.isBot || /^Bot\s+/i.test(this.rawToken) || opts.tokenType === 'bot');
    this.token = this.rawToken.replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    this.intents = opts.intents != null ? Number(opts.intents) : 513;
    this.label = opts.label || 'session';
    this.device = opts.device || 'vr';
    this.status = opts.status || 'online';
    this.customStatus = opts.customStatus || '';
    this.rpcName = opts.rpcName || '';
    this.rpcDetails = opts.rpcDetails || '';
    this.rpcState = opts.rpcState || '';
    this.rpcAppId = opts.rpcAppId || '';
    this.rpcType = opts.rpcType != null ? Number(opts.rpcType) : 0;
    this.rpcLargeImage = opts.rpcLargeImage || '';
    this.rpcLargeText = opts.rpcLargeText || '';
    this.rpcSmallImage = opts.rpcSmallImage || '';
    this.rpcSmallText = opts.rpcSmallText || '';
    
    // Tùy chỉnh thời gian RPC & mở rộng tính năng
    this.rpcTimeMode = opts.rpcTimeMode || 'none'; // 'none' | 'live' | 'custom_hours' | 'custom_epoch'
    this.rpcCustomHours = opts.rpcCustomHours != null ? String(opts.rpcCustomHours) : '12938194812';
    // Hai trường dưới đây được updateConfig ghi vào nhưng trước đây không khởi tạo/không lưu
    // => chế độ elapsed_custom / countdown bị sai sau khi reload. Nay lưu và khôi phục đầy đủ.
    this.rpcElapsedSeconds = opts.rpcElapsedSeconds != null ? Number(opts.rpcElapsedSeconds) : null;
    this.rpcCountdownSeconds = opts.rpcCountdownSeconds != null ? Number(opts.rpcCountdownSeconds) : null;
    this.rpcStartTimestamp = opts.rpcStartTimestamp || null;
    this.rpcStreamUrl = opts.rpcStreamUrl || '';
    this.rpcPartyCurrent = opts.rpcPartyCurrent != null ? Number(opts.rpcPartyCurrent) : null;
    this.rpcPartyMax = opts.rpcPartyMax != null ? Number(opts.rpcPartyMax) : null;
    this.rpcButton1Label = opts.rpcButton1Label || '';
    this.rpcButton1Url = opts.rpcButton1Url || '';
    this.rpcButton2Label = opts.rpcButton2Label || '';
    this.rpcButton2Url = opts.rpcButton2Url || '';
    this.rpcRotateImages = Boolean(opts.rpcRotateImages);
    this.rpcImageList = Array.isArray(opts.rpcImageList) ? opts.rpcImageList : (opts.rpcImageList ? String(opts.rpcImageList).split(/\r?\n/).map(s=>s.trim()).filter(Boolean) : []);
    this.rpcImageInterval = Math.max(3, Number(opts.rpcImageInterval) || 5);
    this._imageRotateIndex = 0;
    this.rpcImageTimer = null;
    this._rpcStartTime = Date.now();

    this.guildId = opts.guildId || '';
    this.channelId = opts.channelId || '';
    this.textChannelId = opts.textChannelId || '';
    this.mute = opts.mute !== false && opts.mute !== 'false';
    this.deaf = opts.deaf !== false && opts.deaf !== 'false';
    this.rotateStatuses = Array.isArray(opts.rotateStatuses) ? opts.rotateStatuses : [];
    this.ngonLines = Array.isArray(opts.ngonLines) ? opts.ngonLines : [];
    this.tagIds = Array.isArray(opts.tagIds) ? opts.tagIds : [];
    this.rotateInterval = Math.max(5, Number(opts.rotateInterval) || 30);
    this.spamInterval = Math.max(3, Number(opts.spamInterval) || 8);
    this.spamEnabled = opts.spamEnabled !== false;
    this.spamType = opts.spamType === 'tru' ? 'tru' : 'ngon'; // 'tru' (1 fixed multiline message) or 'ngon' (cycle through lines)
    this.truText = opts.truText != null ? String(opts.truText) : (opts.spamType === 'tru' && opts.ngonText ? String(opts.ngonText) : '');
    this.onChange = onChange || (() => {});
    
    // Auto Reply / AFK Responder
    this.autoReplyEnabled = Boolean(opts.autoReplyEnabled);
    this.autoReplyText = opts.autoReplyText || '';
    this.autoReplyDmOnly = opts.autoReplyDmOnly !== false;
    this.autoReplyMentionsOnly = Boolean(opts.autoReplyMentionsOnly);
    this.autoReplyCooldown = Math.max(3, Number(opts.autoReplyCooldown) || 15);
    this._replyCooldownMap = new Map();

    // Dọn cache cooldown auto-reply để không phình bộ nhớ theo thời gian
    const cooldownCleanup = setInterval(() => {
      const now = Date.now();
      for (const [userId, ts] of this._replyCooldownMap.entries()) {
        if (now - ts > 10 * 60 * 1000) this._replyCooldownMap.delete(userId);
      }
    }, 5 * 60 * 1000);
    if (typeof cooldownCleanup.unref === 'function') cooldownCleanup.unref();

    // Auto Typing
    this.autoTypingEnabled = Boolean(opts.autoTypingEnabled);
    this.autoTypingChannelId = opts.autoTypingChannelId || '';
    this.autoTypingTimer = null;

    // Auto Reactions
    this.autoReactEnabled = Boolean(opts.autoReactEnabled);
    this.autoReactEmoji = opts.autoReactEmoji || '❤️';
    this.autoReactChannelId = opts.autoReactChannelId || '';
    this.autoReactTargetUserId = opts.autoReactTargetUserId || '';

    // Webhook Alerts
    this.webhookUrl = opts.webhookUrl || '';

    this.state = 'stopped';
    this.voiceState = 'idle';
    this.username = null;
    this.userId = null;
    this.avatar = null;
    this.lastMessage = '';
    this.ws = null;
    this.seq = null;
    this.heartbeatTimer = null;
    this.rotateTimer = null;
    this.spamTimer = null;
    this.voiceKeepTimer = null;
    this.running = false;
    this._rotIdx = 0;
    this._spamIdx = 0;
  }

  toJSON() {
    const t = this.token;
    const preview = t.length > 16 ? t.slice(0, 10) + '…' + t.slice(-4) : '***';
    return {
      id: this.id,
      token: this.token,
      tokenPreview: preview,
      label: this.label,
      device: this.device,
      status: this.status,
      customStatus: this.customStatus,
      rpcName: this.rpcName,
      rpcDetails: this.rpcDetails,
      rpcState: this.rpcState,
      rpcAppId: this.rpcAppId,
      rpcType: this.rpcType,
      rpcLargeImage: this.rpcLargeImage,
      rpcLargeText: this.rpcLargeText,
      rpcSmallImage: this.rpcSmallImage,
      rpcSmallText: this.rpcSmallText,
      rpcTimeMode: this.rpcTimeMode,
      rpcCustomHours: this.rpcCustomHours,
      rpcElapsedSeconds: this.rpcElapsedSeconds,
      rpcCountdownSeconds: this.rpcCountdownSeconds,
      rpcStartTimestamp: this.rpcStartTimestamp,
      rpcStreamUrl: this.rpcStreamUrl,
      rpcPartyCurrent: this.rpcPartyCurrent,
      rpcPartyMax: this.rpcPartyMax,
      rpcButton1Label: this.rpcButton1Label,
      rpcButton1Url: this.rpcButton1Url,
      rpcButton2Label: this.rpcButton2Label,
      rpcButton2Url: this.rpcButton2Url,
      rpcRotateImages: this.rpcRotateImages,
      rpcImageList: this.rpcImageList,
      rpcImageInterval: this.rpcImageInterval,
      guildId: this.guildId,
      channelId: this.channelId,
      textChannelId: this.textChannelId,
      mute: this.mute,
      deaf: this.deaf,
      rotateStatuses: this.rotateStatuses,
      rotateInterval: this.rotateInterval,
      spamType: this.spamType,
      truText: this.truText,
      ngonLines: this.ngonLines,
      ngonCount: this.ngonLines.length,
      tagIds: this.tagIds,
      spamInterval: this.spamInterval,
      spamming: Boolean(this.spamTimer),
      spamEnabled: this.spamEnabled,
      autoReplyEnabled: this.autoReplyEnabled,
      autoReplyText: this.autoReplyText,
      autoReplyDmOnly: this.autoReplyDmOnly,
      autoReplyMentionsOnly: this.autoReplyMentionsOnly,
      autoReplyCooldown: this.autoReplyCooldown,
      autoTypingEnabled: this.autoTypingEnabled,
      autoTypingChannelId: this.autoTypingChannelId,
      autoReactEnabled: this.autoReactEnabled,
      autoReactEmoji: this.autoReactEmoji,
      autoReactChannelId: this.autoReactChannelId,
      autoReactTargetUserId: this.autoReactTargetUserId,
      webhookUrl: this.webhookUrl,
      state: this.state,
      voiceState: this.voiceState,
      username: this.username,
      avatar: this.avatar,
      lastMessage: this.lastMessage,
      isBot: Boolean(this.isBot),
    };
  }

  toSaveJSON() {
    return {
      id: this.id,
      ownerId: this.ownerId,
      token: this.token,
      isBot: Boolean(this.isBot),
      intents: this.intents,
      label: this.label,
      device: this.device,
      status: this.status,
      customStatus: this.customStatus,
      rpcName: this.rpcName,
      rpcDetails: this.rpcDetails,
      rpcState: this.rpcState,
      rpcAppId: this.rpcAppId,
      rpcType: this.rpcType,
      rpcLargeImage: this.rpcLargeImage,
      rpcLargeText: this.rpcLargeText,
      rpcSmallImage: this.rpcSmallImage,
      rpcSmallText: this.rpcSmallText,
      rpcTimeMode: this.rpcTimeMode,
      rpcCustomHours: this.rpcCustomHours,
      rpcElapsedSeconds: this.rpcElapsedSeconds,
      rpcCountdownSeconds: this.rpcCountdownSeconds,
      rpcStartTimestamp: this.rpcStartTimestamp,
      rpcStreamUrl: this.rpcStreamUrl,
      rpcPartyCurrent: this.rpcPartyCurrent,
      rpcPartyMax: this.rpcPartyMax,
      rpcButton1Label: this.rpcButton1Label,
      rpcButton1Url: this.rpcButton1Url,
      rpcButton2Label: this.rpcButton2Label,
      rpcButton2Url: this.rpcButton2Url,
      rpcRotateImages: this.rpcRotateImages,
      rpcImageList: this.rpcImageList,
      rpcImageInterval: this.rpcImageInterval,
      guildId: this.guildId,
      channelId: this.channelId,
      textChannelId: this.textChannelId,
      mute: this.mute,
      deaf: this.deaf,
      rotateStatuses: this.rotateStatuses,
      rotateInterval: this.rotateInterval,
      spamType: this.spamType,
      truText: this.truText,
      ngonLines: this.ngonLines,
      tagIds: this.tagIds,
      spamInterval: this.spamInterval,
      spamEnabled: this.spamEnabled,
      autoReplyEnabled: this.autoReplyEnabled,
      autoReplyText: this.autoReplyText,
      autoReplyDmOnly: this.autoReplyDmOnly,
      autoReplyMentionsOnly: this.autoReplyMentionsOnly,
      autoReplyCooldown: this.autoReplyCooldown,
      autoTypingEnabled: this.autoTypingEnabled,
      autoTypingChannelId: this.autoTypingChannelId,
      autoReactEnabled: this.autoReactEnabled,
      autoReactEmoji: this.autoReactEmoji,
      autoReactChannelId: this.autoReactChannelId,
      autoReactTargetUserId: this.autoReactTargetUserId,
      webhookUrl: this.webhookUrl,
      wasRunning: this.running
    };
  }

  _emit() {
    try { this.onChange(this); } catch (_) {}
  }

  /** Ghi log kèm ownerId để mỗi người dùng chỉ xem được log của mình */
  _log(entry) {
    return logger.add({
      ownerId: this.ownerId,
      sessionId: this.id,
      sessionLabel: this.label || this.username,
      ...entry
    });
  }

  _set(state, msg) {
    this.state = state;
    if (msg) this.lastMessage = msg;
    this._emit();
  }

  _activities() {
    const acts = [];
    if (this.rpcName) {
      const a = { 
        name: String(this.rpcName).slice(0, 128), 
        type: Number(this.rpcType) || 0, 
        created_at: Date.now() 
      };
      
      // Known verified Application IDs for popular Discord games/apps
      const KNOWN_APP_IDS = {
        vrchat: '438122941302374400',
        valorant: '700136079562375258',
        spotify: 'spotify:1',
        'visual studio code': '383226320970055681',
        vscode: '383226320970055681',
        twitch: '1008064669842407424',
        youtube: '463151177531744267',
        genshin: '762434991303950386',
        minecraft: '464878486047522816',
        league: '401518687463587841'
      };

      // Resolve valid application_id
      let validAppId = null;
      if (this.rpcAppId && /^\d{17,20}$/.test(String(this.rpcAppId).trim())) {
        validAppId = String(this.rpcAppId).trim();
      } else {
        const lowerName = String(this.rpcName).toLowerCase();
        for (const [key, id] of Object.entries(KNOWN_APP_IDS)) {
          if (lowerName.includes(key)) {
            validAppId = id;
            break;
          }
        }
      }

      if (validAppId) {
        a.application_id = validAppId;
      }

      if (this.rpcDetails) a.details = String(this.rpcDetails).slice(0, 128);
      if (this.rpcState) a.state = String(this.rpcState).slice(0, 128);

      // Streaming URL
      if (Number(this.rpcType) === 1 && this.rpcStreamUrl) {
        a.url = String(this.rpcStreamUrl).trim();
      }

      // Party info (chỉ gửi khi có application_id hợp lệ)
      if (validAppId && this.rpcPartyCurrent != null && this.rpcPartyMax != null && Number(this.rpcPartyMax) > 0) {
        a.party = {
          id: 'party_' + (this.userId || 'tdinh'),
          size: [Number(this.rpcPartyCurrent) || 1, Number(this.rpcPartyMax) || 5]
        };
      }

      // Elapsed and Countdown timestamps (chuẩn Discord Rich Presence)
      if (this.rpcTimeMode === 'custom_hours' && this.rpcCustomHours) {
        const hours = Math.max(0, Number(this.rpcCustomHours) || 0);
        const msElapsed = Math.floor(hours * 3600 * 1000);
        const startTs = Date.now() - msElapsed;
        a.timestamps = {
          start: startTs > 0 ? startTs : 1000
        };
      } else if (this.rpcTimeMode === 'elapsed_custom') {
        // Tùy chỉnh thời gian đã chơi (Giờ/Phút/Giây)
        const totalSecs = Math.max(0, Number(this.rpcElapsedSeconds) || 0);
        const startTs = Date.now() - (totalSecs * 1000);
        a.timestamps = {
          start: startTs > 0 ? startTs : 1000
        };
      } else if (this.rpcTimeMode === 'countdown') {
        // Đếm ngược thời gian còn lại (End timestamp)
        const totalSecs = Math.max(1, Number(this.rpcCountdownSeconds) || 0);
        a.timestamps = {
          end: Date.now() + (totalSecs * 1000)
        };
      } else if (this.rpcTimeMode === 'live') {
        if (!this._rpcStartTime) this._rpcStartTime = Date.now();
        a.timestamps = { start: this._rpcStartTime };
      } else if (this.rpcTimeMode === 'custom_epoch' && this.rpcStartTimestamp) {
        a.timestamps = { start: Number(this.rpcStartTimestamp) };
      }

      // Buttons (Đúng chuẩn Discord Gateway Opcode 3: buttons là mảng string + metadata.button_urls)
      if (this.rpcButton1Label && this.rpcButton1Url) {
        a.buttons = [String(this.rpcButton1Label).slice(0, 32)];
        const urls = [String(this.rpcButton1Url).trim()];
        if (this.rpcButton2Label && this.rpcButton2Url) {
          a.buttons.push(String(this.rpcButton2Label).slice(0, 32));
          urls.push(String(this.rpcButton2Url).trim());
        }
        a.metadata = { button_urls: urls };
      }
      
      // Assets (xử lý thông minh cho VS Code và các application assets)
      const assets = {};
      let largeImg = this.rpcLargeImage ? String(this.rpcLargeImage).trim() : '';
      let smallImg = this.rpcSmallImage ? String(this.rpcSmallImage).trim() : '';

      // Tự động chuẩn hóa Asset Keys khi dùng App ID của Visual Studio Code (383226320970055681)
      // Tránh tuyệt đối lỗi hiện icon xúc xắc dấu hỏi do Discord không tìm thấy asset
      if (validAppId === '383226320970055681') {
        const normalizeVsAsset = (val, defaultKey) => {
          if (!val) return defaultKey;
          const low = val.toLowerCase();
          if (low.includes('python') || low.includes('.py')) return 'python';
          if (low.includes('react')) return 'react';
          if (low.includes('typescript') || low.includes('.ts') || low === 'ts') return 'ts';
          if (low.includes('javascript') || low.includes('.js') || low.includes('node') || low === 'js') return 'js';
          if (low.includes('html')) return 'html';
          if (low.includes('css')) return 'css';
          if (low.includes('cpp') || low.includes('c++')) return 'cpp';
          if (low.includes('csharp') || low.includes('c#')) return 'csharp';
          if (low.includes('rust')) return 'rust';
          if (low.includes('golang') || low.includes('go')) return 'go';
          if (low.includes('java')) return 'java';
          if (low.includes('docker')) return 'docker';
          if (low.includes('git')) return 'git';
          if (low.includes('json')) return 'json';
          if (low.includes('insider')) return 'vscode_insiders';
          // Nếu người dùng nhập URL hoặc tên không hợp lệ, fallback về defaultKey hợp lệ trong asset VS Code
          if (low.startsWith('http://') || low.startsWith('https://')) return defaultKey;
          return val;
        };

        if (largeImg) largeImg = normalizeVsAsset(largeImg, 'vscode');
        if (smallImg) smallImg = normalizeVsAsset(smallImg, 'js');
      }

      if (largeImg) {
        assets.large_image = largeImg;
        if (this.rpcLargeText) assets.large_text = String(this.rpcLargeText).slice(0, 128);
      }
      if (smallImg) {
        assets.small_image = smallImg;
        if (this.rpcSmallText) assets.small_text = String(this.rpcSmallText).slice(0, 128);
      }
      if (Object.keys(assets).length > 0) {
        a.assets = assets;
      }

      acts.push(a);
    }
    if (this.customStatus) {
      acts.push({ id: 'custom', name: 'Custom Status', type: 4, state: String(this.customStatus).slice(0, 128) });
    }
    return acts;
  }

  _presence() {
    return { status: this.status, since: 0, activities: this._activities(), afk: false };
  }

  _send(op, d) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify({ op, d }));
      } catch (_) {}
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._reconnectAttempts = 0;
    this._set('connecting', 'Đang kết nối Discord Gateway…');
    this._connect();
  }

  /**
   * Hẹn kết nối lại với backoff luỹ thừa (có trần) và chỉ giữ MỘT timer duy nhất,
   * nhờ vậy không thể mở trùng socket cho cùng một session.
   */
  _scheduleReconnect(baseDelayMs = 3000) {
    if (this._reconnectTimer) return;
    this._reconnectAttempts = (this._reconnectAttempts || 0) + 1;
    if (this._reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
      this.running = false;
      this._set('error', `Đã thử kết nối lại ${MAX_RECONNECT_ATTEMPTS} lần nhưng không thành công — tạm dừng phiên để tránh spam Gateway.`);
      return;
    }
    const delay = Math.min(baseDelayMs * Math.pow(2, Math.min(this._reconnectAttempts - 1, 6)), 60000);
    this._set('connecting', `Đang kết nối lại sau ${Math.round(delay / 1000)}s (lần ${this._reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})…`);
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      this._connect();
    }, delay);
  }

  /** Header Authorization chuẩn: bot token bắt buộc có tiền tố "Bot " khi gọi REST */
  _authHeader() {
    return this.isBot ? `Bot ${this.token}` : this.token;
  }

  stop() {
    this.running = false;
    this._clearTimers();
    try {
      if (this.guildId) this._send(4, { guild_id: this.guildId, channel_id: null, self_mute: true, self_deaf: true });
    } catch (_) {}
    try { if (this.ws) this.ws.close(); } catch (_) {}
    this.ws = null;
    this.voiceState = 'idle';
    this._set('stopped', 'Đã dừng');
  }

  _clearTimers() {
    for (const t of [this.heartbeatTimer, this.rotateTimer, this.spamTimer, this.voiceKeepTimer, this.autoTypingTimer, this.rpcImageTimer, this._voiceReconnectTimer, this._reconnectTimer]) {
      if (t) {
        clearInterval(t);
        clearTimeout(t);
      }
    }
    this.heartbeatTimer = this.rotateTimer = this.spamTimer = this.voiceKeepTimer = this.autoTypingTimer = this.rpcImageTimer = this._voiceReconnectTimer = this._reconnectTimer = null;
  }

  _startImageRotate() {
    if (this.rpcImageTimer) clearInterval(this.rpcImageTimer);
    this.rpcImageTimer = null;
    if (!this.rpcRotateImages || !Array.isArray(this.rpcImageList) || this.rpcImageList.length <= 1) return;

    this.rpcImageTimer = setInterval(() => {
      if (!this.running || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      this._imageRotateIndex = (this._imageRotateIndex + 1) % this.rpcImageList.length;
      this.rpcLargeImage = this.rpcImageList[this._imageRotateIndex];
      this._send(3, this._presence());
    }, Math.max(3, this.rpcImageInterval) * 1000);
  }

  _connect() {
    if (!this.running) return;
    // Nếu đã có socket đang mở/đang kết nối thì không mở thêm (tránh 2 kết nối song song)
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return;
    }
    const ws = new WebSocket(GATEWAY);
    this.ws = ws;

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch { return; }
      const { op, t, d, s } = msg;
      if (s != null) this.seq = s;

      if (op === 10) {
        // HELLO
        const interval = d.heartbeat_interval || 41250;
        if (this.heartbeatTimer) clearInterval(this.heartbeatTimer); // tránh interval mồ côi
        this.heartbeatTimer = setInterval(() => this._send(1, this.seq), interval);
        const firstBeat = setTimeout(() => this._send(1, this.seq), interval * 0.3);
        if (typeof firstBeat.unref === 'function') firstBeat.unref();
        this._identify();
      } else if (op === 0) {
        // DISPATCH
        if (t === 'READY') {
          const u = d.user || {};
          this._reconnectAttempts = 0; // kết nối thành công => reset bộ đếm backoff
          if (u.bot) this.isBot = true;
          this.username = u.username || '?';
          this.userId = String(u.id || '');
          if (u.avatar) {
            this.avatar = `https://cdn.discordapp.com/avatars/${this.userId}/${u.avatar}.png?size=128`;
          } else {
            this.avatar = `https://cdn.discordapp.com/embed/avatars/${Number(u.discriminator || 0) % 5}.png`;
          }
          this._set('online', `Online: ${this.username}`);
          this._log({
            sessionId: this.id,
            sessionLabel: this.label || this.username,
            type: 'auth',
            text: `Đã kết nối Discord Gateway thành công (@${this.username})`,
            level: 'success'
          });
          setTimeout(() => this._send(3, this._presence()), 800);
          if (this.guildId && this.channelId) {
            setTimeout(() => this.joinVoice(this.guildId, this.channelId), 1400);
          }
          this._startRotate();
          this._startImageRotate();
          if (this.spamEnabled) {
            this._startSpam();
          }
          if (this.autoTypingEnabled) {
            this._startAutoTyping();
          }
        } else if (t === 'VOICE_STATE_UPDATE' && String(d.user_id) === String(this.userId)) {
          this.voiceState = d.channel_id ? 'connected' : 'left';
          this.lastMessage = 'Voice: ' + this.voiceState;
          this._log({
            sessionId: this.id,
            sessionLabel: this.label || this.username,
            type: 'voice',
            text: d.channel_id ? `Đã kết nối phòng Voice (${d.channel_id})` : `Đã rời phòng Voice (Sẵn sàng tự phục hồi)`,
            level: d.channel_id ? 'success' : 'warning'
          });

          // Watchdog: Tự động phục hồi kết nối Voice nếu phòng bị disconnect bất ngờ
          if (!d.channel_id && this.running && this.guildId && this.channelId) {
            if (this._voiceReconnectTimer) clearTimeout(this._voiceReconnectTimer);
            this._voiceReconnectTimer = setTimeout(() => {
              if (this.running && this.guildId && this.channelId && this.voiceState !== 'connected') {
                this._log({
                  sessionId: this.id,
                  sessionLabel: this.label || this.username,
                  type: 'voice',
                  text: `Watchdog: Tự động kết nối lại phòng voice (${this.channelId})...`,
                  level: 'info'
                });
                this.joinVoice(this.guildId, this.channelId);
              }
            }, 3500);
          } else if (d.channel_id && this._voiceReconnectTimer) {
            clearTimeout(this._voiceReconnectTimer);
            this._voiceReconnectTimer = null;
          }

          this._emit();
        } else if (t === 'MESSAGE_CREATE') {
          this._handleIncomingMessage(d);
        }
      } else if (op === 9) {
        // Invalid session
        this._set('error', 'Phiên hết hạn hoặc không hợp lệ (Opcode 9)');
        this.running = false;
        try { ws.close(); } catch (_) {}
      } else if (op === 7) {
        // Reconnect request from Discord
        try { ws.close(); } catch (_) {}
      }
    });

    ws.on('close', (code) => {
      this._clearTimers();
      this.ws = null;
      
      // FATAL: 4004 is Authentication Failed (Invalid token)
      if (code === 4004) {
        this.running = false;
        this._set('error', 'Token không hợp lệ hoặc đã bị đổi pass (Close 4004)');
        this._sendWebhookAlert('Cảnh báo: Token bị vô hiệu hóa', `Token của phiên **${this.label}** (@${this.username || 'N/A'}) không hợp lệ hoặc đã bị đổi mật khẩu (Close 4004).`, 0xff4b2b);
        this._log({
          sessionId: this.id,
          sessionLabel: this.label || this.username,
          type: 'error',
          text: `Token lỗi hoặc đã bị đổi mật khẩu (Close 4004)`,
          level: 'error'
        });
        return;
      }

      // 4014: Disallowed intent(s) - Bot token lacking privileged intents
      if (code === 4014 && this.isBot && this.intents !== 0) {
        this.intents = 0;
        this.lastMessage = 'Gateway 4014: Tự động chuyển sang Basic Intents (0)...';
        if (this.running) this._scheduleReconnect(1500);
        return;
      }

      // 4013 / 4001: Invalid intents hoặc sai loại gateway identify (bot vs user)
      if ((code === 4013 || code === 4001) && !this._triedBotToggle) {
        this._triedBotToggle = true;
        this.isBot = !this.isBot;
        this.lastMessage = 'Tự động nhận diện lại cấu trúc Token...';
        if (this.running) this._scheduleReconnect(1500);
        return;
      }

      if (this.running) {
        // Backoff luỹ thừa (có trần 60s) và tự dừng sau MAX_RECONNECT_ATTEMPTS lần
        this._scheduleReconnect(3000);
      }
    });

    ws.on('error', (e) => {
      this.lastMessage = String(e.message || e);
      this._emit();
    });
  }

  clearRpc(options = {}) {
    if (this.rpcImageTimer) clearInterval(this.rpcImageTimer);
    this.rpcImageTimer = null;
    this.rpcRotateImages = false;
    this.rpcImageList = [];
    this.rpcName = '';
    this.rpcDetails = '';
    this.rpcState = '';
    this.rpcAppId = '';
    this.rpcLargeImage = '';
    this.rpcLargeText = '';
    this.rpcSmallImage = '';
    this.rpcSmallText = '';
    this.rpcStreamUrl = '';
    this.rpcButton1Label = '';
    this.rpcButton1Url = '';
    this.rpcButton2Label = '';
    this.rpcButton2Url = '';
    this.rpcPartyCurrent = null;
    this.rpcPartyMax = null;
    this.rpcTimeMode = 'none';
    this.rpcElapsedSeconds = null;
    this.rpcCountdownSeconds = null;

    if (options.clearCustomStatus) {
      this.customStatus = '';
    }

    // Gói presence xóa sạch hoàn toàn activity
    const clearPayload = {
      status: this.status === 'vr' ? 'online' : (this.status || 'online'),
      since: 0,
      activities: this.customStatus && !options.clearCustomStatus ? [
        { id: 'custom', name: 'Custom Status', type: 4, state: String(this.customStatus).slice(0, 128) }
      ] : [],
      afk: false
    };

    // 1. Nếu session chưa chạy, tự động khởi động để kết nối Discord Gateway xóa sạch presence
    if (!this.running) {
      this.start();
      this.lastMessage = 'Đang kết nối lại Discord Gateway để xóa sạch RPC cũ...';
      this._emit();
      return;
    }

    // 2. Gửi Opcode 3 với mảng activities rỗng lập tức và gửi nhắc lại sau 400ms và 1200ms
    // TUYỆT ĐỐI KHÔNG ĐÓNG SOCKET: Giữ nguyên WebSocket để Discord Gateway lập tức nhận và broadcast Presence rỗng
    this._send(3, clearPayload);
    setTimeout(() => this._send(3, clearPayload), 400);
    setTimeout(() => this._send(3, clearPayload), 1200);

    // 3. Nếu là User token và yêu cầu xóa Custom Status: gọi REST API xóa Settings trên Discord
    if (options.clearCustomStatus && !this.isBot && this.token) {
      try {
        fetch('https://discord.com/api/v9/users/@me/settings', {
          method: 'PATCH',
          headers: {
            'Authorization': this._authHeader(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ custom_status: null }),
          signal: AbortSignal.timeout(10000)
        }).catch(() => {});
      } catch (_) {}
    }

    this.lastMessage = '✅ Đã xóa sạch toàn bộ Rich Presence & Game Activity cũ khỏi Discord Gateway';
    this._emit();
  }

  _identify() {
    const isVr = this.device === 'vr' || this.status === 'vr';
    const isBot = Boolean(this.isBot);
    const cleanToken = String(this.token).replace(/^Bot\s+/i, '').trim();

    let props;
    if (isVr) {
      // Discord VR chuẩn theo gateway identify: hiện huy hiệu kính VR xanh trên avatar
      props = {
        $os: '',
        $browser: 'Discord VR',
        $device: 'Discord VR',
        $referrer: '',
        $referring_domain: '',
        os: '',
        browser: 'Discord VR',
        device: 'Discord VR'
      };
    } else {
      props = properties(this.device);
    }

    let payload;
    if (isBot) {
      // Bot gateway payload chuẩn discord.py / Discord API
      payload = {
        token: cleanToken,
        properties: props,
        compress: false,
        large_threshold: 250,
        intents: this.intents != null ? this.intents : 513,
        presence: this._presence()
      };
    } else {
      // User token gateway payload
      payload = {
        token: cleanToken,
        capabilities: isVr ? 8193 : 16381,
        properties: props,
        presence: this._presence(),
        compress: false
      };
      if (!isVr) {
        payload.client_state = {
          guild_versions: {}, highest_last_message_id: '0', read_state_version: 0,
          user_guild_settings_version: -1, user_settings_version: -1,
          private_channels_version: '0', api_code_version: 0,
        };
      }
    }
    this._send(2, payload);
  }

  updatePresence(patch = {}, clearFirst = false) {
    if (clearFirst) {
      // Xóa RPC cũ trước khi thiết lập RPC mới để tránh lỗi Discord lưu cache activity cũ
      this._send(3, {
        status: (patch.status === 'vr' ? 'online' : patch.status) || this.status || 'online',
        since: 0,
        activities: [],
        afk: false
      });
    }

    if (patch.status != null) {
      if (patch.status === 'vr') {
        this.status = 'online';
        this.device = 'vr';
      } else {
        this.status = patch.status;
      }
    }
    if (patch.device != null) this.device = patch.device;
    if (patch.customStatus != null) this.customStatus = patch.customStatus;
    if (patch.rpcName != null) this.rpcName = patch.rpcName;
    if (patch.rpcDetails != null) this.rpcDetails = patch.rpcDetails;
    if (patch.rpcState != null) this.rpcState = patch.rpcState;
    if (patch.rpcAppId != null) this.rpcAppId = patch.rpcAppId;
    if (patch.rpcType != null) this.rpcType = Number(patch.rpcType);
    if (patch.rpcLargeImage != null) this.rpcLargeImage = patch.rpcLargeImage;
    if (patch.rpcLargeText != null) this.rpcLargeText = patch.rpcLargeText;
    if (patch.rpcSmallImage != null) this.rpcSmallImage = patch.rpcSmallImage;
    if (patch.rpcSmallText != null) this.rpcSmallText = patch.rpcSmallText;
    if (patch.rpcTimeMode != null) this.rpcTimeMode = patch.rpcTimeMode;
    if (patch.rpcCustomHours != null) this.rpcCustomHours = String(patch.rpcCustomHours);
    if (patch.rpcElapsedSeconds != null) this.rpcElapsedSeconds = Number(patch.rpcElapsedSeconds);
    if (patch.rpcCountdownSeconds != null) this.rpcCountdownSeconds = Number(patch.rpcCountdownSeconds);
    if (patch.rpcStartTimestamp != null) this.rpcStartTimestamp = patch.rpcStartTimestamp;
    if (patch.rpcStreamUrl != null) this.rpcStreamUrl = patch.rpcStreamUrl;
    if (patch.rpcPartyCurrent != null) this.rpcPartyCurrent = patch.rpcPartyCurrent;
    if (patch.rpcPartyMax != null) this.rpcPartyMax = patch.rpcPartyMax;
    if (patch.rpcButton1Label != null) this.rpcButton1Label = patch.rpcButton1Label;
    if (patch.rpcButton1Url != null) this.rpcButton1Url = patch.rpcButton1Url;
    if (patch.rpcButton2Label != null) this.rpcButton2Label = patch.rpcButton2Label;
    if (patch.rpcButton2Url != null) this.rpcButton2Url = patch.rpcButton2Url;
    if (patch.rpcRotateImages != null) this.rpcRotateImages = Boolean(patch.rpcRotateImages);
    if (patch.rpcImageList != null) {
      this.rpcImageList = Array.isArray(patch.rpcImageList) ? patch.rpcImageList : String(patch.rpcImageList).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    }
    if (patch.rpcImageInterval != null) this.rpcImageInterval = Math.max(3, Number(patch.rpcImageInterval) || 5);

    this._startImageRotate();

    const sendNew = () => {
      this._send(3, this._presence());
      this.lastMessage = 'Status & RPC đã cập nhật';
      this._emit();
    };

    if (clearFirst) {
      setTimeout(sendNew, 1000);
    } else {
      sendNew();
    }
  }

  updateConfig(patch = {}, clearFirst = false) {
    const isVrRequested = patch.status === 'vr' || patch.device === 'vr';
    const deviceChanged = (patch.device != null && patch.device !== this.device) || (isVrRequested && this.device !== 'vr');
    if (patch.label != null) this.label = patch.label;
    if (patch.device != null) this.device = patch.device;
    if (isVrRequested) this.device = 'vr';

    // Update presence
    this.updatePresence(patch, clearFirst);

    if (!this.running) {
      this.start();
    } else if (deviceChanged) {
      // Reconnect so Gateway IDENTIFY sends the new device properties (Oculus Meta Quest VR)
      try { if (this.ws) this.ws.close(); } catch (_) {}
    }

    // Update voice settings
    if (patch.guildId != null) this.guildId = String(patch.guildId);
    if (patch.channelId != null) this.channelId = String(patch.channelId);
    if (patch.mute != null) this.mute = patch.mute !== false && patch.mute !== 'false';
    if (patch.deaf != null) this.deaf = patch.deaf !== false && patch.deaf !== 'false';

    // Update spam settings
    let spamChanged = false;
    if (patch.spamType != null) {
      const st = patch.spamType === 'tru' ? 'tru' : 'ngon';
      if (st !== this.spamType) {
        this.spamType = st;
        spamChanged = true;
      }
    }
    if (patch.truText != null) {
      this.truText = String(patch.truText);
      spamChanged = true;
    }
    if (patch.ngonText != null && (this.spamType === 'tru' || patch.spamType === 'tru')) {
      this.truText = String(patch.ngonText);
      spamChanged = true;
    }
    if (patch.textChannelId != null && patch.textChannelId !== this.textChannelId) {
      this.textChannelId = String(patch.textChannelId).trim();
      spamChanged = true;
    }
    if (patch.spamInterval != null) {
      const si = Math.max(3, Number(patch.spamInterval) || 8);
      if (si !== this.spamInterval) {
        this.spamInterval = si;
        spamChanged = true;
      }
    }
    if (patch.tagIds != null) {
      this.tagIds = Array.isArray(patch.tagIds)
        ? patch.tagIds
        : String(patch.tagIds).replace(/,/g, ' ').split(/\s+/).filter(Boolean);
    }
    if (patch.ngonLines != null) {
      this.ngonLines = Array.isArray(patch.ngonLines)
        ? patch.ngonLines
        : String(patch.ngonLines).split(/\n/).map((l) => l.trim()).filter(Boolean);
      spamChanged = true;
    }
    if (patch.spamEnabled != null) {
      this.spamEnabled = Boolean(patch.spamEnabled);
      spamChanged = true;
    }

    if (spamChanged && this.running) {
      const hasContent = this.spamType === 'tru' 
        ? Boolean(this.truText || this.ngonLines.length)
        : Boolean(this.ngonLines.length);

      if (this.spamEnabled && hasContent && this.textChannelId) {
        this._startSpam();
      } else {
        this.stopSpam();
      }
    }

    // Update rotate statuses
    if (patch.rotateStatuses != null) {
      this.rotateStatuses = Array.isArray(patch.rotateStatuses)
        ? patch.rotateStatuses
        : String(patch.rotateStatuses).split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (patch.rotateInterval != null) {
      this.rotateInterval = Math.max(5, Number(patch.rotateInterval) || 30);
    }
    // Update AutoBot settings
    if (patch.autoReplyEnabled != null) this.autoReplyEnabled = Boolean(patch.autoReplyEnabled);
    if (patch.autoReplyText != null) this.autoReplyText = String(patch.autoReplyText);
    if (patch.autoReplyDmOnly != null) this.autoReplyDmOnly = Boolean(patch.autoReplyDmOnly);
    if (patch.autoReplyMentionsOnly != null) this.autoReplyMentionsOnly = Boolean(patch.autoReplyMentionsOnly);
    if (patch.autoReplyCooldown != null) this.autoReplyCooldown = Math.max(3, Number(patch.autoReplyCooldown) || 15);

    if (patch.autoTypingEnabled != null) {
      this.autoTypingEnabled = Boolean(patch.autoTypingEnabled);
      if (this.autoTypingEnabled && this.running) this._startAutoTyping();
      else this._stopAutoTyping();
    }
    if (patch.autoTypingChannelId != null) {
      this.autoTypingChannelId = String(patch.autoTypingChannelId).trim();
      if (this.autoTypingEnabled && this.running) this._startAutoTyping();
    }

    if (patch.autoReactEnabled != null) this.autoReactEnabled = Boolean(patch.autoReactEnabled);
    if (patch.autoReactEmoji != null) this.autoReactEmoji = String(patch.autoReactEmoji).trim();
    if (patch.autoReactChannelId != null) this.autoReactChannelId = String(patch.autoReactChannelId).trim();
    if (patch.autoReactTargetUserId != null) this.autoReactTargetUserId = String(patch.autoReactTargetUserId).trim();

    if (patch.webhookUrl != null) this.webhookUrl = String(patch.webhookUrl).trim();

    this._emit();
  }

  joinVoice(guildId, channelId) {
    this.guildId = String(guildId || this.guildId).trim();
    this.channelId = String(channelId || this.channelId).trim();
    if (!this.guildId || !this.channelId) return;

    if (!this.running) {
      this.start();
      return;
    }

    this.voiceState = 'joining';
    this.lastMessage = 'Đang vào voice…';
    this._emit();
    this._send(4, {
      guild_id: this.guildId, channel_id: this.channelId,
      self_mute: !!this.mute, self_deaf: !!this.deaf, self_video: false,
    });

    if (this.voiceKeepTimer) clearInterval(this.voiceKeepTimer);
    this.voiceKeepTimer = setInterval(() => {
      if (!this.running || !this.channelId) return;
      this._send(4, {
        guild_id: this.guildId, channel_id: this.channelId,
        self_mute: !!this.mute, self_deaf: !!this.deaf, self_video: false,
      });
    }, 45000);
  }

  leaveVoice() {
    if (this.guildId) {
      this._send(4, { guild_id: this.guildId, channel_id: null, self_mute: true, self_deaf: true });
    }
    this.channelId = '';
    this.voiceState = 'idle';
    this.lastMessage = 'Đã rời voice';
    if (this.voiceKeepTimer) clearInterval(this.voiceKeepTimer);
    this._emit();
  }

  _startRotate() {
    if (this.rotateTimer) clearInterval(this.rotateTimer);
    if (!this.rotateStatuses.length && !(this.ngonLines.length && !this.textChannelId)) return;
    this.rotateTimer = setInterval(() => {
      if (this.rotateStatuses.length) {
        this.status = this.rotateStatuses[this._rotIdx % this.rotateStatuses.length];
      }
      if (this.ngonLines.length && !this.textChannelId) {
        this.customStatus = String(this.ngonLines[this._rotIdx % this.ngonLines.length]).slice(0, 128);
      }
      this._rotIdx++;
      this.updatePresence({});
    }, this.rotateInterval * 1000);
  }

  _formatNgon(line) {
    let body = String(line).trim();
    if (!body.startsWith('#')) body = '# > ' + body;
    const tags = (this.tagIds || []).map((id) => `<@${id}>`).join(' ');
    if (tags) body = body + ' ' + tags;
    return body.slice(0, 2000);
  }

  _formatTru(text) {
    let body = String(text || '').trim();
    if (!body) return '';
    // Preserve newlines, format first line with # > if not starting with #
    if (!body.startsWith('#')) {
      body = '# > ' + body;
    }
    const tags = (this.tagIds || []).map((id) => `<@${id}>`).join(' ');
    if (tags) body = body + '\n' + tags;
    return body.slice(0, 2000);
  }

  _sendMessage(content) {
    if (!this.textChannelId) return;
    // Đang bị rate limit thì không gửi tiếp (tránh bị Discord khoá tài khoản)
    if (this._rateLimitedUntil && Date.now() < this._rateLimitedUntil) return;
    const data = JSON.stringify({ content });
    const req = https.request({
      hostname: 'discord.com',
      path: `/api/v9/channels/${this.textChannelId}/messages`,
      method: 'POST',
      headers: {
        Authorization: this._authHeader(),
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'User-Agent': (DEVICE_PROFILES[this.device] || DEVICE_PROFILES.desktop).browser_user_agent,
      },
    }, (res) => {
      // Prevent socket leak
      res.resume();

      if (res.statusCode === 200 || res.statusCode === 201) {
        const typeLabel = this.spamType === 'tru' ? 'Trụ' : 'Ngôn';
        this.lastMessage = `Spam ${typeLabel} OK (${new Date().toLocaleTimeString('vi-VN')})`;
      } else if (res.statusCode === 429) {
        // Bị rate limit: tạm dừng gửi 30s thay vì tiếp tục bắn đúng chu kỳ
        this._rateLimitedUntil = Date.now() + 30000;
        this.lastMessage = 'Spam bị Rate Limit (HTTP 429) — tạm dừng gửi 30s';
      } else if (res.statusCode === 401 || res.statusCode === 403) {
        this.lastMessage = `Spam dừng: Lỗi quyền/token (HTTP ${res.statusCode})`;
        this.stopSpam();
      } else {
        this.lastMessage = `Spam phản hồi HTTP ${res.statusCode}`;
      }
      this._emit();
    });

    applyTimeout(req);
    req.on('error', (e) => {
      this.lastMessage = 'Spam lỗi: ' + e.message;
      this._emit();
    });

    req.write(data);
    req.end();
  }

  _startSpam() {
    this.stopSpam();
    if (!this.textChannelId) return;

    if (this.spamType === 'tru') {
      // Chế độ 1: Treo trụ - spam 1 tin nhắn cố định, giữ nguyên xuống dòng, lặp đi lặp lại
      const raw = this.truText || (this.ngonLines.length ? this.ngonLines.join('\n') : '');
      if (!raw.trim()) return;
      const content = this._formatTru(raw);
      if (!content) return;

      this.spamEnabled = true;
      this.lastMessage = 'Đang treo trụ (lặp 1 tin nhắn)…';
      this.spamTimer = setInterval(() => {
        if (!this.running || !this.spamEnabled) return;
        this._sendMessage(content);
      }, this.spamInterval * 1000);
    } else {
      // Chế độ 2: Treo ngôn - lấy theo từng dòng, xoay vòng các câu khác nhau
      if (!this.ngonLines.length) return;
      this.spamEnabled = true;
      this.lastMessage = 'Đang treo ngôn (xoay vòng câu)…';
      this.spamTimer = setInterval(() => {
        if (!this.running || !this.spamEnabled) return;
        const line = this.ngonLines[this._spamIdx % this.ngonLines.length];
        this._spamIdx++;
        this._sendMessage(this._formatNgon(line));
      }, this.spamInterval * 1000);
    }
    this._emit();
  }

  startSpam() {
    this.spamEnabled = true;
    if (!this.running) this.start();
    this._startSpam();
  }

  stopSpam() {
    this.spamEnabled = false;
    if (this.spamTimer) clearInterval(this.spamTimer);
    this.spamTimer = null;
    this.lastMessage = 'Đã dừng spam';
    this._emit();
  }

  _handleIncomingMessage(msg) {
    if (!msg || !msg.author || msg.author.id === this.userId || msg.author.bot) return;

    // 1. Auto Reactions
    if (this.autoReactEnabled && this.autoReactEmoji) {
      let shouldReact = true;
      if (this.autoReactChannelId && msg.channel_id !== this.autoReactChannelId) shouldReact = false;
      if (this.autoReactTargetUserId && msg.author.id !== this.autoReactTargetUserId) shouldReact = false;
      if (shouldReact && msg.id) {
        this._addReaction(msg.channel_id, msg.id, this.autoReactEmoji);
      }
    }

    // 2. Auto Reply / AFK
    if (this.autoReplyEnabled && this.autoReplyText) {
      const isDm = !msg.guild_id;
      const isMention = Array.isArray(msg.mentions) && msg.mentions.some(m => String(m.id) === String(this.userId));
      
      let eligible = false;
      if (this.autoReplyDmOnly && this.autoReplyMentionsOnly) {
        eligible = isDm || isMention;
      } else if (this.autoReplyDmOnly) {
        eligible = isDm;
      } else if (this.autoReplyMentionsOnly) {
        eligible = isMention;
      } else {
        eligible = isDm || isMention;
      }

      if (eligible) {
        const now = Date.now();
        const cooldown = (this.autoReplyCooldown || 15) * 1000;
        const lastSent = this._replyCooldownMap.get(msg.author.id) || 0;
        if (now - lastSent >= cooldown) {
          this._replyCooldownMap.set(msg.author.id, now);
          this._sendAutoReply(msg.channel_id, msg.id, this.autoReplyText, msg.author.username);
        }
      }
    }
  }

  _sendAutoReply(channelId, messageId, content, targetUser) {
    const data = JSON.stringify({
      content: String(content || '').slice(0, 2000),
      message_reference: { message_id: messageId }
    });

    const req = https.request({
      hostname: 'discord.com',
      path: `/api/v9/channels/${channelId}/messages`,
      method: 'POST',
      headers: {
        Authorization: this._authHeader(),
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'User-Agent': (DEVICE_PROFILES[this.device] || DEVICE_PROFILES.desktop).browser_user_agent,
      },
    }, (res) => {
      res.resume();
      if (res.statusCode >= 200 && res.statusCode < 300) {
        this._log({
          sessionId: this.id,
          sessionLabel: this.label || this.username,
          type: 'reply',
          text: `Đã tự rep tin nhắn của @${targetUser || 'user'}: "${content.slice(0, 40)}"`,
          level: 'success'
        });
      }
    });

    applyTimeout(req);
    req.on('error', (e) => {
      this._log({
        sessionId: this.id,
        sessionLabel: this.label || this.username,
        type: 'reply',
        text: `Lỗi auto reply: ${e.message}`,
        level: 'warning'
      });
    });

    req.write(data);
    req.end();
  }

  _addReaction(channelId, messageId, emoji) {
    const encodedEmoji = encodeURIComponent(emoji);
    const req = https.request({
      hostname: 'discord.com',
      path: `/api/v9/channels/${channelId}/messages/${messageId}/reactions/${encodedEmoji}/%40me`,
      method: 'PUT',
      headers: {
        Authorization: this._authHeader(),
        'Content-Length': 0,
        'User-Agent': (DEVICE_PROFILES[this.device] || DEVICE_PROFILES.desktop).browser_user_agent,
      },
    }, (res) => {
      res.resume();
      if (res.statusCode >= 200 && res.statusCode < 300) {
        this._log({
          sessionId: this.id,
          sessionLabel: this.label || this.username,
          type: 'react',
          text: `Đã thả react ${emoji} vào tin nhắn`,
          level: 'success'
        });
      }
    });

    applyTimeout(req);
    req.on('error', () => {});
    req.end();
  }

  _startAutoTyping() {
    this._stopAutoTyping();
    if (!this.autoTypingEnabled || !this.autoTypingChannelId) return;

    const sendTyping = () => {
      if (!this.running || !this.autoTypingEnabled || !this.autoTypingChannelId) return;
      const req = https.request({
        hostname: 'discord.com',
        path: `/api/v9/channels/${this.autoTypingChannelId}/typing`,
        method: 'POST',
        headers: {
          Authorization: this._authHeader(),
          'Content-Length': 0,
          'User-Agent': (DEVICE_PROFILES[this.device] || DEVICE_PROFILES.desktop).browser_user_agent,
        },
      }, (res) => {
        res.resume();
      });
      applyTimeout(req);
    req.on('error', () => {});
      req.end();
    };

    sendTyping();
    this.autoTypingTimer = setInterval(sendTyping, 9000);
  }

  _stopAutoTyping() {
    if (this.autoTypingTimer) clearInterval(this.autoTypingTimer);
    this.autoTypingTimer = null;
  }

  _sendWebhookAlert(title, desc, color = 0xff4b2b) {
    if (!this.webhookUrl) return;
    logger.sendDiscordWebhook(this.webhookUrl, {
      title: `⚠️ [tdintasked] ${title}`,
      description: desc,
      color,
      fields: [
        { name: 'Session', value: `${this.label || 'Token'} (@${this.username || 'N/A'})`, inline: true },
        { name: 'Thời gian', value: new Date().toLocaleString('vi-VN'), inline: true }
      ],
      footer: { text: 'tdintasked Alert System' }
    });
  }
}

module.exports = { DiscordSession, DEVICE_PROFILES };
