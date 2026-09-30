// services/tokenChanger.js — Discord Token Regenerator · tdinh logic
const crypto = require('crypto');

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const BUILD_NUMBER = 373618;
const BASE_URL = 'https://discord.com/api/v9';

function getSuperProperties() {
  const props = {
    os: 'Windows',
    browser: 'Chrome',
    device: '',
    system_locale: 'en-US',
    browser_user_agent: USER_AGENT,
    browser_version: '131.0.0.0',
    os_version: '10',
    referrer: '',
    referring_domain: '',
    referrer_current: '',
    referring_domain_current: '',
    release_channel: 'stable',
    client_build_number: BUILD_NUMBER,
    client_event_source: null,
  };
  return Buffer.from(JSON.stringify(props)).toString('base64');
}

function getHeaders(token = null, fingerprint = null) {
  const headers = {
    'Accept': '*/*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cache-Control': 'no-cache',
    'Content-Type': 'application/json',
    'Origin': 'https://discord.com',
    'Referer': 'https://discord.com/channels/@me',
    'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
    'User-Agent': USER_AGENT,
    'X-Debug-Options': 'bugReporterEnabled',
    'X-Discord-Locale': 'en-US',
    'X-Discord-Timezone': 'Asia/Ho_Chi_Minh',
    'X-Super-Properties': getSuperProperties(),
  };

  if (token) headers['Authorization'] = token.trim();
  if (fingerprint) headers['X-Fingerprint'] = fingerprint;
  return headers;
}

function randomKey(len = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

class TokenRegenerator {
  constructor(rawToken) {
    let t = String(rawToken || '').trim();
    if (t.split(':').length >= 3 && t.split(':').pop().length > 50) {
      t = t.split(':').pop().trim();
    }
    this.token = t.replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    this.handoffKey = randomKey(32);
    this.newToken = null;
  }

  async getFingerprint() {
    try {
      const res = await fetch(`${BASE_URL}/experiments`, {
        method: 'GET',
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        return data.fingerprint || null;
      }
    } catch (_) {}
    return null;
  }

  async checkToken() {
    try {
      const res = await fetch(`${BASE_URL}/users/@me`, {
        method: 'GET',
        headers: getHeaders(this.token)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (_) {}
    return null;
  }

  async requestHandoff() {
    try {
      const res = await fetch(`${BASE_URL}/auth/handoff`, {
        method: 'POST',
        headers: getHeaders(this.token),
        body: JSON.stringify({ key: this.handoffKey })
      });
      if (res.ok) {
        const data = await res.json();
        return data.handoff_token || null;
      }
    } catch (_) {}
    return null;
  }

  async exchangeHandoff(handoffToken, fingerprint) {
    try {
      const res = await fetch(`${BASE_URL}/auth/handoff/exchange`, {
        method: 'POST',
        headers: getHeaders(null, fingerprint),
        body: JSON.stringify({
          handoff_token: handoffToken,
          key: this.handoffKey
        })
      });
      if (res.ok) {
        const data = await res.json();
        return data.token || null;
      }
    } catch (_) {}
    return null;
  }

  async logoutOld() {
    try {
      await fetch(`${BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getHeaders(this.token),
        body: JSON.stringify({ provider: null, voip_provider: null })
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async verifyNew(token) {
    try {
      const res = await fetch(`${BASE_URL}/users/@me`, {
        method: 'GET',
        headers: getHeaders(token)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (_) {}
    return null;
  }

  async regenerate() {
    if (!this.token) {
      return { success: false, error: 'Token trống' };
    }

    // Step 1: Check if original token is alive
    const user = await this.checkToken();
    if (!user) {
      return { success: false, error: 'Token đã die hoặc bị khóa (Locked/Invalid)' };
    }

    // Step 2: Request handoff token
    const handoffToken = await this.requestHandoff();
    if (!handoffToken) {
      return { success: false, username: user.username, error: 'Không lấy được handoff token từ Discord' };
    }

    // Step 3: Get experiment fingerprint
    const fingerprint = await this.getFingerprint();

    // Step 4: Exchange handoff for new token
    const newToken = await this.exchangeHandoff(handoffToken, fingerprint);
    if (!newToken) {
      return { success: false, username: user.username, error: 'Đổi handoff lấy token mới thất bại' };
    }

    // Step 5: Invalidate old token session
    await this.logoutOld();

    // Step 6: Verify new token
    const verifiedUser = await this.verifyNew(newToken);
    if (!verifiedUser) {
      return { success: false, username: user.username, error: 'Token mới không vượt qua bước xác minh' };
    }

    this.newToken = newToken;
    return {
      success: true,
      username: verifiedUser.username,
      userId: verifiedUser.id,
      oldToken: this.token,
      newToken: newToken
    };
  }
}

/**
 * Batch regenerates an array of tokens
 */
async function regenerateTokens(tokens = []) {
  const results = [];
  for (let i = 0; i < tokens.length; i++) {
    const raw = String(tokens[i] || '').trim();
    if (!raw || raw.startsWith('#')) continue;
    const client = new TokenRegenerator(raw);
    const result = await client.regenerate();
    results.push(result);
  }
  return results;
}

module.exports = {
  TokenRegenerator,
  regenerateTokens
};
