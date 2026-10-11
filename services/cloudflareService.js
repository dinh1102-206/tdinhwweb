// services/cloudflareService.js — Cloudflare Turnstile configuration & verification
const db = require('../db');

// ---------------------------------------------------------------------------
// Turnstile keys
// ---------------------------------------------------------------------------
// SECURITY: Không lưu/giải mã key trong source nữa.
// Trước đây file này "mã hoá" key bằng AES-256-CBC với salt nằm ngay trong file
// (VAULT_SALT) và cả secret key còn nằm trong comment => bất kỳ ai có source đều
// giải mã được, nên lớp "vault" đó không có giá trị bảo mật.
// Key giờ chỉ đọc từ:
//   1. biến môi trường (khuyến nghị cho production)
//   2. cấu hình lưu trong data/settings.json (nhập qua Admin Panel)
// => Nếu repo/token cũ từng bị chia sẻ, hãy rotate key trên Cloudflare Dashboard.
function getTurnstileSiteKey() {
  const key = process.env.CLOUDFLARE_TURNSTILE_SITE_KEY || db.getSetting('cloudflareTurnstileSiteKey') || '';
  return String(key).trim();
}

function getTurnstileSecretKey() {
  const key = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || db.getSetting('cloudflareTurnstileSecretKey') || '';
  return String(key).trim();
}

function isTurnstileConfigured() {
  return Boolean(getTurnstileSiteKey() && getTurnstileSecretKey());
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
  if (!secretKey) {
    // Fail-closed: chưa cấu hình secret thì không thể xác minh, không được cho qua.
    return { success: false, message: 'Máy chủ chưa cấu hình Cloudflare Turnstile Secret Key' };
  }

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
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!res.ok) {
      return { success: false, message: `Lỗi kết nối tới Cloudflare: ${res.statusText}` };
    }

    const data = await res.json();
    if (data.success) {
      return { success: true, details: data };
    }

    const errCodes = (data['error-codes'] || []).join(', ');
    return {
      success: false,
      message: `Xác thực Cloudflare Turnstile thất bại: ${errCodes || 'Mã xác thực không hợp lệ'}`,
      details: data
    };
  } catch (err) {
    const reason = err.name === 'TimeoutError' ? 'Quá thời gian xác thực với Cloudflare' : 'Không thể kết nối đến máy chủ Cloudflare';
    console.error('Turnstile verification error:', err.message);
    return { success: false, message: reason };
  }
}

module.exports = {
  getTurnstileSiteKey,
  getTurnstileSecretKey,
  isTurnstileConfigured,
  verifyTurnstileToken
};
