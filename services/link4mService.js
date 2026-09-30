// services/link4mService.js — Link4M Shortener & Verification Engine
const crypto = require('crypto');

const LINK4M_API_KEY = process.env.LINK4M_API_KEY || '6a75e90d9a710228a14e6d06';

class Link4mService {
  constructor() {
    this.pendingVerifications = new Map(); // token -> { userId, createdAt, points, ip }
    
    // Auto-clean expired pending tokens (older than 2 hours)
    setInterval(() => {
      const now = Date.now();
      for (const [token, data] of this.pendingVerifications.entries()) {
        if (now - data.createdAt > 2 * 60 * 60 * 1000) {
          this.pendingVerifications.delete(token);
        }
      }
    }, 10 * 60 * 1000);
  }

  /**
   * Tạo link rút gọn Link4M với URL đích ngẫu nhiên (base link random)
   * để Link4M không bị trùng lặp URL đích.
   */
  async generateShortLink(userId, originHost) {
    const token = crypto.randomBytes(16).toString('hex');
    const randomSlug = crypto.randomBytes(6).toString('hex');
    const randomSalt = Math.floor(Math.random() * 900000 + 100000);

    // Lưu phiên chờ xác minh (+10 points)
    this.pendingVerifications.set(token, {
      userId: String(userId),
      createdAt: Date.now(),
      points: 10
    });

    // Base link ngẫu nhiên đến trang đích xác minh
    let baseDomain = process.env.APP_URL;
    if (!baseDomain) {
      if (originHost && !originHost.includes('localhost') && !originHost.includes('127.0.0.1')) {
        baseDomain = `https://${originHost}`;
      } else {
        // Fallback domain công khai để Link4M không từ chối localhost
        baseDomain = 'https://dinh1102-206.github.io/tdinhwweb';
      }
    }

    const destinationUrl = `${baseDomain.replace(/\/+$/, '')}/verify-link/${randomSlug}?token=${token}&sig=${randomSalt}&uid=${userId}&time=${Date.now()}`;

    // Gọi Link4M Quick Link API
    const quickApiUrl = `https://link4m.co/st?api=${LINK4M_API_KEY}&url=${encodeURIComponent(destinationUrl)}`;

    try {
      const res = await fetch(quickApiUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const location = res.headers.get('location');
      if (location && (location.startsWith('http://') || location.startsWith('https://'))) {
        return {
          ok: true,
          token,
          shortUrl: location
        };
      }

      // Fallback: nếu không redirect lấy được location, dùng trực tiếp link /st
      return {
        ok: true,
        token,
        shortUrl: quickApiUrl
      };
    } catch (err) {
      console.error('Lỗi khi gọi Link4M API:', err.message);
      return {
        ok: true,
        token,
        shortUrl: quickApiUrl
      };
    }
  }

  /**
   * Xác minh mã token sau khi người dùng vượt link4m thành công
   */
  verifyToken(token) {
    if (!token) return null;
    const cleanToken = String(token).trim();
    const data = this.pendingVerifications.get(cleanToken);
    if (!data) return null;

    // Xóa ngay để chống reuse
    this.pendingVerifications.delete(cleanToken);
    return data;
  }
}

module.exports = new Link4mService();
