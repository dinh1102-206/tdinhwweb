// services/link4mService.js — Link4M Shortener & Verification Engine
const crypto = require('crypto');

const PENDING_TTL_MS = 2 * 60 * 60 * 1000; // 2 giờ

class Link4mService {
  constructor() {
    // token -> { userId, createdAt, completed, completedAt, credited, ip }
    this.pendingVerifications = new Map();

    const cleanupTimer = setInterval(() => this._cleanup(), 10 * 60 * 1000);
    if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();
  }

  _cleanup() {
    const now = Date.now();
    for (const [token, data] of this.pendingVerifications.entries()) {
      if (now - data.createdAt > PENDING_TTL_MS) {
        this.pendingVerifications.delete(token);
      }
    }
  }

  getApiKey() {
    return String(process.env.LINK4M_API_KEY || '').trim();
  }

  isConfigured() {
    return Boolean(this.getApiKey());
  }

  /**
   * Tạo link rút gọn Link4M. Token phiên trả về client chỉ để đối chiếu,
   * KHÔNG phải bằng chứng đã vượt link — bước xác minh thật nằm ở completeToken().
   */
  async generateShortLink(userId, originHost) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('Máy chủ chưa cấu hình LINK4M_API_KEY. Vui lòng liên hệ Admin.');
    }

    const token = crypto.randomBytes(16).toString('hex');
    const randomSlug = crypto.randomBytes(6).toString('hex');

    this.pendingVerifications.set(token, {
      userId: String(userId),
      createdAt: Date.now(),
      completed: false,
      completedAt: null,
      credited: false,
      ip: ''
    });

    // Base URL công khai: bắt buộc cấu hình để Link4M chấp nhận link đích.
    let baseDomain = String(process.env.APP_URL || process.env.PUBLIC_BASE_URL || '').trim();
    if (!baseDomain) {
      if (originHost && !originHost.includes('localhost') && !originHost.includes('127.0.0.1')) {
        baseDomain = `https://${originHost}`;
      } else {
        throw new Error('Chưa cấu hình APP_URL nên không thể tạo link Link4M công khai. Vui lòng đặt APP_URL trong .env');
      }
    }

    // Không nhúng userId vào URL đích để tránh lộ thông tin người dùng qua Referer/log.
    const destinationUrl = `${baseDomain.replace(/\/+$/, '')}/verify-link/${randomSlug}?token=${token}`;

    const quickApiUrl = `https://link4m.co/st?api=${apiKey}&url=${encodeURIComponent(destinationUrl)}`;

    try {
      const res = await fetch(quickApiUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        signal: AbortSignal.timeout(15000)
      });

      const location = res.headers.get('location');
      if (location && (location.startsWith('http://') || location.startsWith('https://'))) {
        return { ok: true, token, shortUrl: location };
      }

      return { ok: true, token, shortUrl: quickApiUrl };
    } catch (err) {
      console.error('Lỗi khi gọi Link4M API:', err.message);
      return { ok: true, token, shortUrl: quickApiUrl };
    }
  }

  /**
   * Đánh dấu token đã thực sự đi qua trang xác minh của máy chủ
   * (người dùng được Link4M chuyển hướng về /verify-link?token=...).
   */
  completeToken(token, meta = {}) {
    if (!token) return null;
    const data = this.pendingVerifications.get(String(token).trim());
    if (!data) return null;
    if (!data.completed) {
      data.completed = true;
      data.completedAt = Date.now();
      data.ip = String(meta.ip || data.ip || '');
    }
    return data;
  }

  getTokenStatus(token) {
    if (!token) return null;
    const data = this.pendingVerifications.get(String(token).trim());
    if (!data) return null;
    return { completed: Boolean(data.completed), credited: Boolean(data.credited) };
  }

  /**
   * Xác minh token để cộng điểm. Chỉ token ĐÃ đi qua trang xác minh
   * (completed === true) và chưa từng được cộng (credited === false) mới hợp lệ,
   * nhờ vậy không thể gọi generate -> verify để farm điểm.
   */
  verifyToken(token) {
    if (!token) return null;
    const cleanToken = String(token).trim();
    const data = this.pendingVerifications.get(cleanToken);
    if (!data) return null;
    if (!data.completed || data.credited) return null;

    data.credited = true;
    data.creditedAt = Date.now();
    return data;
  }
}

module.exports = new Link4mService();
