const crypto = require('crypto');
const db = require('../db');

// Khóa nội bộ để giải mã bảo mật vault
const VAULT_SALT = 'td_winter_cloudflare_vault_2026';

// Dữ liệu site key & secret key đã mã hóa chuẩn AES-256-CBC (Lưu cứng an toàn)
// Site Key: 0x4AAAAAAFNScbbNI8yUXkqa
// Secret Key: 0x4AAAAAAFNScfAq-CTS3pho2cJkNvW16jE
const HARDCODED_ENC_SITE_KEY = '776ead9343aa67ff1d06d1a1188247d1:794467f0bf2c425b3ff6d7884b8edc6a33c4094dc4c8ac7d82b1211ffb31dbd8';
const HARDCODED_ENC_SECRET_KEY = 'b0613805c4904abe31a86d231f9b21e0:6ef058463e67be6c5e5fdb40269387e690610c0cd0f4116b3301a4925856fb8d7c54c5b8b8ad7b4e757ae2f152d82e7c';

function decryptSecret(encPayload) {
  try {
    const [ivHex, encText] = encPayload.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const key = crypto.createHash('sha256').update(VAULT_SALT).digest();
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted.trim();
  } catch (err) {
    console.error('[Cloudflare Vault] Lỗi giải mã key:', err.message);
    return '';
  }
}

// Giải mã sẵn sàng khi runtime chạy
const DECRYPTED_SITE_KEY = decryptSecret(HARDCODED_ENC_SITE_KEY);
const DECRYPTED_SECRET_KEY = decryptSecret(HARDCODED_ENC_SECRET_KEY);

function getTurnstileSiteKey() {
  return (
    process.env.CLOUDFLARE_TURNSTILE_SITE_KEY ||
    db.getSetting('cloudflareTurnstileSiteKey') ||
    DECRYPTED_SITE_KEY
  ).trim();
}

function getTurnstileSecretKey() {
  return (
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    db.getSetting('cloudflareTurnstileSecretKey') ||
    DECRYPTED_SECRET_KEY
  ).trim();
}

/**
 * Xác thực token Turnstile từ Cloudflare API
 * @param {string} token - Turnstile token gửi từ client
 * @param {string} remoteIp - IP client (CF-Connecting-IP)
 * @returns {Promise<{ success: boolean, message?: string, details?: any }>}
 */
async function verifyTurnstileToken(token, remoteIp = '') {
  if (!token) {
    return { success: false, message: 'Thiếu mã xác thực Turnstile (token)' };
  }

  const secretKey = getTurnstileSecretKey();

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (remoteIp) {
      formData.append('remoteip', remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    if (!res.ok) {
      return { success: false, message: `Lỗi kết nối tới Cloudflare: ${res.statusText}` };
    }

    const data = await res.json();
    if (data.success) {
      return { success: true, details: data };
    } else {
      const errCodes = (data['error-codes'] || []).join(', ');
      return {
        success: false,
        message: `Xác thực Cloudflare Turnstile thất bại: ${errCodes || 'Mã xác thực không hợp lệ'}`,
        details: data
      };
    }
  } catch (err) {
    console.error('Turnstile verification error:', err);
    return { success: false, message: 'Không thể kết nối đến máy chủ Cloudflare' };
  }
}

module.exports = {
  getTurnstileSiteKey,
  getTurnstileSecretKey,
  verifyTurnstileToken
};
