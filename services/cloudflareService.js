// services/cloudflareService.js
// Quản lý tích hợp Cloudflare: Real IP, Turnstile Anti-bot, Web Analytics, Caching
const db = require('../db');

// Cloudflare test keys chính thức (luôn pass dùng cho môi trường dev/demo)
const DEFAULT_TURNSTILE_SITE_KEY = '1x00000000000000000000AA';
const DEFAULT_TURNSTILE_SECRET_KEY = '1x0000000000000000000000000000000AA';

function getTurnstileSiteKey() {
  return (
    process.env.CLOUDFLARE_TURNSTILE_SITE_KEY ||
    db.getSetting('cloudflareTurnstileSiteKey') ||
    DEFAULT_TURNSTILE_SITE_KEY
  ).trim();
}

function getTurnstileSecretKey() {
  return (
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    db.getSetting('cloudflareTurnstileSecretKey') ||
    DEFAULT_TURNSTILE_SECRET_KEY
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
