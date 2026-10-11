// services/loggerService.js — Real-time event logger buffer & Webhook notifier
const https = require('https');

class LoggerService {
  constructor(maxLogs = 500) {
    this.maxLogs = maxLogs;
    this.logs = [];
    this.idCounter = 0;
  }

  add(entry) {
    const log = {
      id: ++this.idCounter,
      timestamp: Date.now(),
      timeFormatted: new Date().toLocaleTimeString('vi-VN'),
      // ownerId dùng để tách log theo người dùng: mỗi user chỉ xem được log của mình
      ownerId: entry.ownerId ? String(entry.ownerId) : 'system',
      sessionId: entry.sessionId || 'system',
      sessionLabel: entry.sessionLabel || 'System',
      type: entry.type || 'info', // 'voice', 'spam', 'reply', 'react', 'error', 'info', 'auth'
      text: entry.text || '',
      level: entry.level || 'info' // 'info', 'success', 'warning', 'error'
    };

    this.logs.push(log);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    return log;
  }

  /**
   * @param {number} sinceId  chỉ lấy log có id lớn hơn
   * @param {string|null} sessionId  lọc theo session (tùy chọn)
   * @param {string|null} ownerId  nếu có: chỉ trả log của owner này (null = tất cả, dành cho Super Owner)
   */
  getLogs(sinceId = 0, sessionId = null, ownerId = null) {
    let result = this.logs;
    if (ownerId) {
      result = result.filter((l) => l.ownerId === String(ownerId));
    }
    if (sinceId) {
      result = result.filter((l) => l.id > Number(sinceId));
    }
    if (sessionId && sessionId !== 'all') {
      result = result.filter((l) => l.sessionId === sessionId);
    }
    return result;
  }

  clear(ownerId = null) {
    if (!ownerId) {
      this.logs = [];
      return;
    }
    this.logs = this.logs.filter((l) => l.ownerId !== String(ownerId));
  }

  sendDiscordWebhook(webhookUrl, embed) {
    if (!webhookUrl || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) return;
    try {
      const url = new URL(webhookUrl);
      const data = JSON.stringify({
        username: 'tdintasked Alert System',
        avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
        embeds: [embed]
      });

      const req = https.request({
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: 'POST',
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          'User-Agent': 'tdintasked-Notifier/2.0'
        }
      }, (res) => {
        res.resume();
      });

      req.on('timeout', () => req.destroy(new Error('webhook timeout')));
      req.on('error', () => {});
      req.write(data);
      req.end();
    } catch (_) {}
  }
}

const logger = new LoggerService(500);
module.exports = logger;
