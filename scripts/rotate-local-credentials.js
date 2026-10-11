#!/usr/bin/env node
/**
 * scripts/rotate-local-credentials.js
 *
 * Làm sạch & làm mới credential đang nằm trong dữ liệu runtime cục bộ (thư mục data/).
 * Các file này đã được .gitignore loại khỏi git, nhưng token thật vẫn nằm plaintext trên
 * ổ đĩa và có thể bị lộ qua backup / zip / chia sẻ thư mục.
 *
 * Việc script làm:
 *   1. Xoá "discordBotToken" trong data/settings.json  -> nhập lại qua Admin Panel sau khi rotate.
 *   2. Xoá token bot trong data/bot_vr.json            -> bot VR sẽ không tự chạy cho tới khi nhập token mới.
 *   3. Sinh lại authToken cho mọi user trong data/users.json (token cũ bị vô hiệu hoá).
 *   4. Xoá data/web_sessions.json                      -> mọi phiên đăng nhập cũ không còn dùng được.
 *
 * Chạy: npm run rotate-credentials
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf-8');
}

function rotateSettings() {
  const file = path.join(DATA_DIR, 'settings.json');
  const data = readJson(file);
  if (!data) return 'settings.json: không đọc được (bỏ qua)';
  let changed = false;
  if (data.discordBotToken) {
    delete data.discordBotToken;
    changed = true;
  }
  if (changed) writeJson(file, data);
  return changed ? 'settings.json: đã xoá discordBotToken' : 'settings.json: không có token để xoá';
}

function rotateBotVr() {
  const file = path.join(DATA_DIR, 'bot_vr.json');
  const data = readJson(file);
  if (!data) return 'bot_vr.json: không tồn tại hoặc không đọc được (bỏ qua)';
  let changed = false;
  if (data.token) {
    data.token = '';
    data.autoStart = false;
    changed = true;
  }
  if (data.owners && typeof data.owners === 'object') {
    for (const owner of Object.values(data.owners)) {
      if (owner && owner.token) {
        owner.token = '';
        owner.autoStart = false;
        changed = true;
      }
    }
  }
  if (changed) writeJson(file, data);
  return changed ? 'bot_vr.json: đã xoá token bot' : 'bot_vr.json: không có token để xoá';
}

function rotateUserAuthTokens() {
  const file = path.join(DATA_DIR, 'users.json');
  const data = readJson(file);
  if (!data || !data.users) return 'users.json: không đọc được (bỏ qua)';
  let count = 0;
  for (const user of Object.values(data.users)) {
    if (!user || typeof user !== 'object') continue;
    user.authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
    count++;
  }
  writeJson(file, data);
  return `users.json: đã sinh lại authToken cho ${count} user (token cũ không dùng được nữa)`;
}

function dropWebSessions() {
  const file = path.join(DATA_DIR, 'web_sessions.json');
  if (!fs.existsSync(file)) return 'web_sessions.json: không tồn tại (bỏ qua)';
  fs.rmSync(file, { force: true });
  return 'web_sessions.json: đã xoá (mọi phiên đăng nhập cũ bị huỷ)';
}

function main() {
  if (!fs.existsSync(DATA_DIR)) {
    console.log('Không tìm thấy thư mục data/ — không có gì để làm.');
    return;
  }
  console.log('🔐 Làm mới credential cục bộ trong data/ ...\n');
  for (const line of [rotateSettings(), rotateBotVr(), rotateUserAuthTokens(), dropWebSessions()]) {
    console.log('  • ' + line);
  }
  console.log('\n✅ Xong. Lưu ý:');
  console.log('   - Hãy rotate (đổi mới) mọi token/secret từng bị lộ trên Discord Developer Portal, Cloudflare và Link4M.');
  console.log('   - Nhập lại Bot Token mới trong Admin Panel hoặc .env (DISCORD_BOT_TOKEN).');
  console.log('   - Mọi người dùng cần đăng nhập lại bằng Discord OAuth2.');
}

main();
