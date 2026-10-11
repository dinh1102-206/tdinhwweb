// services/usernameSniperService.js — Discord Unique Username Sniper & Auto-Changer with Proxy Verification
const https = require('https');
const http = require('http');
const { URL } = require('url');
const { HttpsProxyAgent } = require('https-proxy-agent');

const DISCORD_CHECK_ENDPOINT = 'https://discord.com/api/v9/unique-username/username-attempt-unauthed';
const DISCORD_CLAIM_ENDPOINT = 'https://discord.com/api/v9/users/@me';

class UsernameSniperService {
  constructor() {
    this.status = 'idle'; // 'idle' | 'testing_proxies' | 'running' | 'success' | 'stopped'
    this.targetUsernames = [];
    this.proxies = [];
    this.liveProxies = [];
    this.token = '';
    this.password = '';
    this.webhookUrl = '';
    this.intervalMs = 1500;
    this.attempts = 0;
    this.currentProxyIndex = 0;
    this.timer = null;
    this.logs = [];
    this.lastResult = null;
    // Người đang sở hữu tiến trình Sniper (chống việc user khác điều khiển tiến trình của nhau)
    this.ownerId = null;
  }

  log(text, type = 'info') {
    const entry = {
      time: new Date().toLocaleTimeString('vi-VN'),
      text,
      type // 'info' | 'success' | 'warn' | 'error'
    };
    this.logs.unshift(entry);
    if (this.logs.length > 100) this.logs.pop();
    console.log(`[Sniper ${entry.time}] ${text}`);
  }

  /**
   * Trạng thái Sniper. Chỉ chủ sở hữu (hoặc Super Owner) xem được chi tiết;
   * người khác chỉ thấy trạng thái tổng quát, không lộ token/webhook/log.
   */
  getStatus(ctx = {}) {
    const ownerId = ctx && ctx.ownerId ? String(ctx.ownerId) : null;
    const isSuper = Boolean(ctx && ctx.isSuper);
    const isOwner = !this.ownerId || !ownerId || isSuper || this.ownerId === ownerId;

    if (!isOwner) {
      return {
        status: this.status,
        locked: true,
        attempts: this.attempts,
        message: 'Tiến trình Sniper đang được điều khiển bởi người dùng khác.'
      };
    }

    return {
      status: this.status,
      locked: false,
      ownerId: this.ownerId,
      targetUsernames: this.targetUsernames,
      totalProxies: this.proxies.length,
      liveProxiesCount: this.liveProxies.length,
      attempts: this.attempts,
      hasToken: Boolean(this.token),
      tokenPreview: this.token ? `${this.token.slice(0, 10)}...${this.token.slice(-6)}` : '',
      hasPassword: Boolean(this.password),
      webhookConfigured: Boolean(this.webhookUrl),
      intervalMs: this.intervalMs,
      logs: this.logs.slice(0, 40),
      lastResult: this.lastResult
    };
  }

  /**
   * Kiểm tra xem 1 proxy có Live hay không.
   * TUYỆT ĐỐI không check qua IP host; nếu proxy không phản hồi => Dead.
   */
  async checkProxyLive(proxyStr, timeoutMs = 4000) {
    let cleanProxy = String(proxyStr).trim();
    if (!cleanProxy) return false;
    if (!cleanProxy.startsWith('http://') && !cleanProxy.startsWith('https://')) {
      cleanProxy = 'http://' + cleanProxy;
    }

    return new Promise((resolve) => {
      try {
        const agent = new HttpsProxyAgent(cleanProxy);
        const options = {
          hostname: 'discord.com',
          path: '/api/v9/experiments',
          method: 'GET',
          agent: agent,
          timeout: timeoutMs,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
          }
        };

        const req = https.request(options, (res) => {
          res.resume();
          // Nếu nhận được phản hồi HTTP từ Discord qua proxy (200, 404, 429, ...) => Proxy kết nối thành công!
          if (res.statusCode >= 200 && res.statusCode < 500) {
            resolve({ live: true, proxy: cleanProxy, statusCode: res.statusCode });
          } else {
            resolve({ live: false, proxy: cleanProxy, error: `HTTP ${res.statusCode}` });
          }
        });

        req.on('timeout', () => {
          req.destroy();
          resolve({ live: false, proxy: cleanProxy, error: 'Timeout' });
        });

        req.on('error', (err) => {
          resolve({ live: false, proxy: cleanProxy, error: err.message });
        });

        req.end();
      } catch (err) {
        resolve({ live: false, proxy: cleanProxy, error: err.message });
      }
    });
  }

  /**
   * Quét toàn bộ danh sách Proxy để lọc ra những proxy Live
   */
  async testAllProxies(proxyList) {
    const list = (Array.isArray(proxyList) ? proxyList : []).slice(0, 200);
    this.status = 'testing_proxies';
    this.log(`Bắt đầu kiểm tra ${list.length} proxy qua kết nối Discord API...`);

    const results = [];
    const validLive = [];

    // Chạy batch 10 proxy song song
    for (let i = 0; i < list.length; i += 10) {
      const chunk = list.slice(i, i + 10);
      const batchRes = await Promise.all(chunk.map(p => this.checkProxyLive(p)));
      for (const r of batchRes) {
        results.push(r);
        if (r.live) validLive.push(r.proxy);
      }
    }

    this.liveProxies = validLive;
    this.log(`Hoàn tất kiểm tra proxy: ${validLive.length}/${list.length} proxy LIVE hợp lệ.`, validLive.length > 0 ? 'success' : 'error');
    
    if (this.webhookUrl) {
      this.sendWebhookNotification(
        '🌐 Báo cáo Kiểm Tra Proxy Live',
        `Đã kiểm tra **${list.length}** proxy.\n• Proxy Live: **${validLive.length}**\n• Proxy Dead: **${list.length - validLive.length}**`,
        validLive.length > 0 ? 0x10b981 : 0xef4444
      );
    }

    return {
      total: list.length,
      liveCount: validLive.length,
      liveProxies: validLive,
      details: results
    };
  }

  /**
   * Gửi thông báo Discord Webhook
   */
  async sendWebhookNotification(title, description, color = 0x38bdf8, fields = []) {
    // Chỉ cho phép webhook Discord thật (trước đây chỉ cần startsWith('http') => SSRF tới host nội bộ)
    if (!this.webhookUrl || !/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/(v\d+\/)?webhooks\//.test(this.webhookUrl)) {
      return;
    }

    try {
      const payload = JSON.stringify({
        username: 'tdintasked Sniper Alert',
        avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
        embeds: [{
          title,
          description,
          color,
          fields,
          timestamp: new Date().toISOString(),
          footer: { text: 'tdintasked Discord System V2.5' }
        }]
      });

      const parsedUrl = new URL(this.webhookUrl);
      const req = https.request({
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }
      }, (res) => {
        res.resume();
      });

      req.on('error', () => {});
      req.write(payload);
      req.end();
    } catch (_) {}
  }

  /**
   * Bắt đầu tiến trình Sniper
   */
  async startSniper(config = {}, ctx = {}) {
    const ownerId = ctx && ctx.ownerId ? String(ctx.ownerId) : null;
    const isSuper = Boolean(ctx && ctx.isSuper);

    if (this.status === 'running') {
      if (this.ownerId && ownerId && !isSuper && this.ownerId !== ownerId) {
        return { ok: false, error: 'Sniper đang chạy cho người dùng khác. Vui lòng thử lại sau.' };
      }
      return { ok: false, error: 'Sniper đang trong tiến trình chạy!' };
    }

    const {
      targetUsernames = [],
      proxies = [],
      token = '',
      password = '',
      webhookUrl = '',
      intervalMs = 1500
    } = config || {};

    const cleanUsernames = (Array.isArray(targetUsernames) ? targetUsernames : String(targetUsernames).split(/[\n,]/))
      .map(u => String(u).trim().toLowerCase().replace(/^@/, ''))
      .filter(u => u.length >= 2 && u.length <= 32)
      .slice(0, 200);

    if (cleanUsernames.length === 0) {
      return { ok: false, error: 'Vui lòng nhập ít nhất 1 username mục tiêu cần snipe!' };
    }

    const rawProxies = (Array.isArray(proxies) ? proxies : String(proxies).split(/\r?\n/))
      .map(p => String(p).trim())
      .filter(Boolean)
      .slice(0, 200);

    if (rawProxies.length === 0) {
      return { 
        ok: false, 
        error: 'BẮT BUỘC phải cung cấp danh sách Proxy! Hệ thống tuyệt đối không kiểm tra bằng IP của Web/Host.' 
      };
    }

    const cleanWebhook = String(webhookUrl || '').trim();
    if (cleanWebhook && !/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/(v\d+\/)?webhooks\//.test(cleanWebhook)) {
      return { ok: false, error: 'Webhook URL không hợp lệ. Chỉ chấp nhận webhook Discord (https://discord.com/api/webhooks/...)' };
    }

    this.ownerId = ownerId;
    this.targetUsernames = cleanUsernames;
    this.proxies = rawProxies;
    this.token = String(token || '').trim();
    this.password = String(password || '').trim();
    this.webhookUrl = cleanWebhook;
    this.intervalMs = Math.max(800, Number(intervalMs) || 1500);
    this.attempts = 0;
    this.currentProxyIndex = 0;
    this.lastResult = null;

    this.log(`Đang xác thực liveness cho ${rawProxies.length} proxy trước khi khởi chạy Sniper...`);
    const checkResult = await this.testAllProxies(rawProxies);

    if (checkResult.liveCount === 0) {
      this.status = 'idle';
      this.log('❌ KHÔNG CÓ PROXY LIVE NÀO! Hủy tiến trình để bảo vệ IP máy chủ.', 'error');
      return { 
        ok: false, 
        error: 'Tất cả proxy bạn cung cấp đều không kết nối được! Vui lòng thay thế proxy mới (chỉ check qua proxy).' 
      };
    }

    this.status = 'running';
    this.log(`🚀 KHỞI CHẠY SNIPER: Đang theo dõi [${cleanUsernames.join(', ')}] với ${this.liveProxies.length} Live Proxy!`, 'success');

    this.sendWebhookNotification(
      '🚀 Khởi Chạy Discord Username Sniper',
      `Bắt đầu theo dõi **${cleanUsernames.length}** username:\n\`${cleanUsernames.join(', ')}\`\n\n• Proxy Live: **${this.liveProxies.length}**\n• Tần suất: **${this.intervalMs}ms**\n• Tự động đổi: **${this.token && this.password ? 'BẬT (Token + Password)' : 'TẮT (Chỉ thông báo Webhook)'}**`,
      0x38bdf8
    );

    this._runLoop();
    return { ok: true, liveCount: this.liveProxies.length };
  }

  /**
   * Vòng lặp kiểm tra username qua Proxy Live
   */
  _runLoop() {
    if (this.status !== 'running') return;

    if (this.liveProxies.length === 0) {
      this.status = 'stopped';
      this.log('❌ Hết proxy live khả dụng! Đã dừng tiến trình để tránh leak IP host.', 'error');
      return;
    }

    const currentUsername = this.targetUsernames[this.attempts % this.targetUsernames.length];
    const proxy = this.liveProxies[this.currentProxyIndex % this.liveProxies.length];
    this.currentProxyIndex++;
    this.attempts++;

    this._checkUsernameViaProxy(currentUsername, proxy)
      .then(async (result) => {
        if (result.available) {
          // USERNAME TRỐNG (AVAILABLE)!
          this.log(`🎉 PHÁT HIỆN USERNAME TRỐNG: "${currentUsername}"!`, 'success');
          this.lastResult = {
            username: currentUsername,
            availableAt: new Date().toISOString(),
            proxy
          };

          // Gửi thông báo Webhook ngay lập tức
          await this.sendWebhookNotification(
            '🎯 PHÁT HIỆN USERNAME DISCORD KHẢ DỤNG!',
            `Username **@${currentUsername}** hiện đang mở (chưa có người đăng ký)!\n\n• Proxy phát hiện: \`${proxy}\`\n• Số lần thử: **${this.attempts}**`,
            0x22c55e,
            [{ name: 'Username', value: `@${currentUsername}`, inline: true }]
          );

          // Tự động đổi nếu đã cấu hình Token & Password
          if (this.token && this.password) {
            await this._claimUsername(currentUsername, proxy);
          } else {
            this.log(`ℹ️ Không có Token/Password để tự động đổi. Đã bắn thông báo Webhook.`, 'warn');
          }

          this.status = 'success';
          return;
        } else if (result.rateLimited) {
          this.log(`⚠️ Proxy ${proxy} bị Rate Limit (429). Tự động đổi proxy tiếp theo...`, 'warn');
        } else if (result.error) {
          // Bỏ qua lỗi proxy tạm thời
        } else {
          // Username taken
          if (this.attempts % 10 === 0) {
            this.log(`[#${this.attempts}] Đang quét: @${currentUsername} (Đã có người dùng) via Proxy`);
          }
        }

        // Lặp lại sau intervalMs
        if (this.status === 'running') {
          this.timer = setTimeout(() => this._runLoop(), this.intervalMs);
        }
      })
      .catch(() => {
        if (this.status === 'running') {
          this.timer = setTimeout(() => this._runLoop(), this.intervalMs);
        }
      });
  }

  /**
   * Gọi Discord API endpoint qua Proxy Live
   */
  _checkUsernameViaProxy(username, proxy) {
    return new Promise((resolve) => {
      try {
        const agent = new HttpsProxyAgent(proxy);
        const postData = JSON.stringify({ username });

        const options = {
          hostname: 'discord.com',
          path: '/api/v9/unique-username/username-attempt-unauthed',
          method: 'POST',
          agent: agent,
          timeout: 4500,
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData),
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
            'Accept': '*/*',
            'Accept-Language': 'en-US,en;q=0.9',
            'Origin': 'https://discord.com',
            'Referer': 'https://discord.com/'
          }
        };

        const req = https.request(options, (res) => {
          let body = '';
          res.on('data', chunk => { body += chunk; });
          res.on('end', () => {
            if (res.statusCode === 200) {
              try {
                const data = JSON.parse(body);
                // {"taken": false} => USERNAME TRỐNG!
                if (data.taken === false) {
                  resolve({ available: true, username, data });
                } else {
                  resolve({ available: false, username, data });
                }
              } catch (_) {
                resolve({ available: false, error: 'JSON parse error' });
              }
            } else if (res.statusCode === 429) {
              resolve({ available: false, rateLimited: true });
            } else {
              resolve({ available: false, error: `HTTP ${res.statusCode}` });
            }
          });
        });

        req.on('timeout', () => {
          req.destroy();
          resolve({ available: false, error: 'Timeout' });
        });

        req.on('error', (err) => {
          resolve({ available: false, error: err.message });
        });

        req.write(postData);
        req.end();
      } catch (err) {
        resolve({ available: false, error: err.message });
      }
    });
  }

  /**
   * Tự động gửi gói tin đổi Username khi phát hiện trống
   */
  async _claimUsername(username, proxy) {
    this.log(`⚡ Đang gửi yêu cầu đổi tên thành "@${username}" cho tài khoản...`);

    return new Promise((resolve) => {
      try {
        const agent = proxy ? new HttpsProxyAgent(proxy) : undefined;
        const postData = JSON.stringify({
          username: username,
          password: this.password
        });

        const cleanToken = this.token.replace(/^Bot\s+/i, '').trim();

        const options = {
          hostname: 'discord.com',
          path: DISCORD_CLAIM_ENDPOINT,
          method: 'PATCH',
          agent: agent,
          timeout: 6000,
          headers: {
            'Authorization': cleanToken,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData),
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
            'Origin': 'https://discord.com',
            'Referer': 'https://discord.com/channels/@me'
          }
        };

        const req = https.request(options, (res) => {
          let body = '';
          res.on('data', chunk => { body += chunk; });
          res.on('end', async () => {
            if (res.statusCode === 200) {
              try {
                const userObj = JSON.parse(body);
                this.log(`🎉🎉🎉 CHÚC MỪNG! ĐÃ ĐỔI THÀNH CÔNG USERNAME: @${userObj.username}!`, 'success');
                await this.sendWebhookNotification(
                  '👑 SNIPE THÀNH CÔNG USERNAME DISCORD!',
                  `Tài khoản đã đổi sang username mới thành công rực rỡ!\n\n• Username Mới: **@${userObj.username}**\n• User ID: \`${userObj.id}\`\n• Số lần quét: **${this.attempts}**`,
                  0x10b981
                );
                resolve({ success: true, user: userObj });
              } catch (_) {
                resolve({ success: true });
              }
            } else {
              this.log(`❌ Đổi username thất bại: HTTP ${res.statusCode} — ${body}`, 'error');
              await this.sendWebhookNotification(
                '⚠️ Đổi Username Thất Bại (Cần xác minh)',
                `Phát hiện username **@${username}** khả dụng nhưng Discord trả về mã lỗi **HTTP ${res.statusCode}**:\n\`\`\`${body.slice(0, 500)}\`\`\``,
                0xef4444
              );
              resolve({ success: false, error: body });
            }
          });
        });

        req.on('timeout', () => {
          req.destroy();
          resolve({ success: false, error: 'Claim request timeout' });
        });

        req.on('error', (err) => {
          this.log(`❌ Lỗi kết nối khi đổi username: ${err.message}`, 'error');
          resolve({ success: false, error: err.message });
        });

        req.write(postData);
        req.end();
      } catch (err) {
        this.log(`❌ Lỗi ngoại lệ khi đổi username: ${err.message}`, 'error');
        resolve({ success: false, error: err.message });
      }
    });
  }

  /**
   * Tự động sinh danh sách username Discord theo các mẫu được yêu cầu:
   * - semi_3: 3 chữ/số kèm 1 dấu _ hoặc . (vd: j92_, .2jd, a_b9, 9x.k)
   * - semi_1c: Các dấu . _ nhiều và 1 chữ hoặc số bất kỳ (vd: _._x, _1._, _._._z, ._.9)
   * - 5c: 5 ký tự ngẫu nhiên (chữ hoặc số)
   * - semi_4c: 4 chữ/số kèm 1 dấu _ hoặc . (tổng 5 ký tự)
   * - prefix: Bắt đầu bằng tiền tố tùy chọn + hậu tố ngẫu nhiên
   * - 3c / 4c: 3 hoặc 4 ký tự thuần chữ/số
   */
  generateUsernames({ mode = 'semi_3', count = 4, prefix = '', charset = 'all', length = 4, discordSafe = false } = {}) {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const digits = '0123456789';
    let charPool = letters + digits;
    if (charset === 'letters') charPool = letters;
    else if (charset === 'numbers') charPool = digits;

    const getRandomChar = () => charPool[Math.floor(Math.random() * charPool.length)];
    const getRandomSymbol = (isEdge = false) => {
      if (discordSafe && isEdge) return '_';
      return Math.random() > 0.5 ? '_' : '.';
    };

    // Giới hạn trần sinh username: trước đây cho tới 10 triệu và chạy đồng bộ
    // trên main thread => treo cả máy chủ (DoS).
    const MAX_GENERATE = 20000;
    const targetCount = Math.max(1, Math.min(MAX_GENERATE, Number(count) || 4));
    const results = new Set();
    let tries = 0;
    let duplicateStreak = 0;
    const maxTries = Math.min(targetCount * 4, 30000000);

    while (results.size < targetCount && tries < maxTries && duplicateStreak < 50000) {
      tries++;
      let name = '';

      if (mode === 'semi_3') {
        // 3 chữ cái hoặc số + 1 dấu _ hoặc . (độ dài 4)
        let l = '';
        for (let i = 0; i < 3; i++) l += getRandomChar();
        const pos = Math.floor(Math.random() * 4);
        const isEdge = (pos === 0 || pos === 3);
        const sym = getRandomSymbol(isEdge);
        name = l.slice(0, pos) + sym + l.slice(pos);
      } 
      else if (mode === 'semi_1c') {
        // Nhiều dấu . và _ kèm đúng 1 chữ hoặc số bất kỳ
        const len = Math.max(3, Math.min(6, Number(length) || 4));
        const oneChar = getRandomChar();
        const charPos = Math.floor(Math.random() * len);
        const chars = [];
        for (let i = 0; i < len; i++) {
          if (i === charPos) {
            chars.push(oneChar);
          } else {
            const isEdge = (i === 0 || i === len - 1);
            const prev = chars[i - 1];
            // Discord không cho phép 2 dấu chấm liên tiếp '..'
            if (prev === '.') {
              chars.push('_');
            } else {
              chars.push(getRandomSymbol(isEdge));
            }
          }
        }
        name = chars.join('');
      } 
      else if (mode === '5c') {
        // 5 ký tự ngẫu nhiên
        for (let i = 0; i < 5; i++) name += getRandomChar();
      } 
      else if (mode === 'semi_4c') {
        // 4 chữ/số + 1 dấu _ hoặc . (độ dài 5)
        let l = '';
        for (let i = 0; i < 4; i++) l += getRandomChar();
        const pos = Math.floor(Math.random() * 5);
        const isEdge = (pos === 0 || pos === 4);
        const sym = getRandomSymbol(isEdge);
        name = l.slice(0, pos) + sym + l.slice(pos);
      } 
      else if (mode === 'prefix') {
        // Tiền tố tự nhập + hậu tố ngẫu nhiên
        const cleanPrefix = (prefix || 'td_').toLowerCase().replace(/[^a-z0-9_.]/g, '');
        const sufLen = Math.max(1, Math.min(6, Number(length) || 2));
        let suf = '';
        for (let i = 0; i < sufLen; i++) suf += getRandomChar();
        name = cleanPrefix + suf;
      } 
      else if (mode === '3c') {
        for (let i = 0; i < 3; i++) name += getRandomChar();
      } 
      else if (mode === '4c') {
        for (let i = 0; i < 4; i++) name += getRandomChar();
      }

      if (name && !name.includes('..')) {
        const prevSize = results.size;
        results.add(name);
        if (results.size === prevSize) duplicateStreak++;
        else duplicateStreak = 0;
      }
    }

    return Array.from(results);
  }

  stopSniper(ctx = {}) {
    const ownerId = ctx && ctx.ownerId ? String(ctx.ownerId) : null;
    const isSuper = Boolean(ctx && ctx.isSuper);
    if (this.ownerId && ownerId && !isSuper && this.ownerId !== ownerId) {
      return { ok: false, error: 'Tiến trình Sniper đang thuộc về người dùng khác.' };
    }
    this.status = 'stopped';
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.log('🛑 Đã dừng tiến trình Sniper.');
    return { ok: true };
  }
}

module.exports = new UsernameSniperService();
