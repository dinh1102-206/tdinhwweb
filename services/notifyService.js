// services/notifyService.js
// Gửi thông báo tự động về Discord Webhook cho Admin khi có sự kiện hệ thống
const db = require('../db');

/**
 * Gửi webhook Discord dạng Embed sang trọng
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.description
 * @param {number} [options.color] - Hex color code (ví dụ: 0x38bdf8)
 * @param {Array<{ name: string, value: string, inline?: boolean }>} [options.fields]
 */
async function sendAdminWebhook({ title, description, color = 0x38bdf8, fields = [] }) {
  try {
    const webhookUrl = process.env.DISCORD_ADMIN_WEBHOOK || db.getSetting('adminWebhookUrl') || '';
    if (!webhookUrl || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      return false;
    }

    const payload = {
      username: 'tdintasked System Monitor',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
      embeds: [
        {
          title: title || 'Thông Báo Hệ Thống tdintasked',
          description: description || '',
          color: color || 0x38bdf8,
          fields: fields || [],
          timestamp: new Date().toISOString(),
          footer: {
            text: 'tdintasked Cloud • Realtime Notifier',
            icon_url: 'https://cdn.discordapp.com/embed/avatars/0.png'
          }
        }
      ]
    };

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000)
    });

    return res.ok;
  } catch (err) {
    console.warn('[NOTIFY] Lỗi gửi Discord webhook thông báo:', err.message);
    return false;
  }
}

module.exports = {
  sendAdminWebhook
};
