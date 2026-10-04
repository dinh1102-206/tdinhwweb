// run-tunnel.js — Chạy Cloudflare Tunnel tự động cho tdintasked web
const fs = require('fs');
const path = require('path');
const https = require('https');
const { spawn, execSync } = require('child_process');

const PORT = process.env.PORT || 3000;
const BIN_DIR = path.join(__dirname, 'bin');
const CLOUDFLARED_PATH = path.join(BIN_DIR, 'cloudflared.exe');
const DOWNLOAD_URL = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe';

async function ensureCloudflared() {
  // 1. Kiểm tra xem đã có sẵn trong PATH chưa
  try {
    execSync('cloudflared --version', { stdio: 'ignore' });
    return 'cloudflared';
  } catch (_) {}

  // 2. Kiểm tra xem đã tải sẵn vào thư mục bin chưa
  if (fs.existsSync(CLOUDFLARED_PATH)) {
    return CLOUDFLARED_PATH;
  }

  // 3. Tự động tải cloudflared.exe portable từ Cloudflare GitHub Releases
  console.log('⚡ Đang tự động tải Cloudflare Tunnel (cloudflared.exe)...');
  if (!fs.existsSync(BIN_DIR)) {
    fs.mkdirSync(BIN_DIR, { recursive: true });
  }

  await downloadFile(DOWNLOAD_URL, CLOUDFLARED_PATH);
  console.log('✅ Đã tải xong cloudflared.exe!\n');
  return CLOUDFLARED_PATH;
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const get = (targetUrl) => {
      https.get(targetUrl, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return get(res.headers.location);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`Tải thất bại với mã lỗi HTTP: ${res.statusCode}`));
        }
        res.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    };
    get(url);
  });
}

async function startTunnel() {
  console.log('🌐 Đang khởi tạo Cloudflare Tunnel cho http://localhost:' + PORT + '...');

  let cmd;
  try {
    cmd = await ensureCloudflared();
  } catch (err) {
    console.error('❌ Không thể tải cloudflared tự động:', err.message);
    console.log('\n💡 Bạn có thể cài đặt thủ công bằng lệnh PowerShell:');
    console.log('   winget install --id Cloudflare.cloudflared');
    process.exit(1);
  }

  const child = spawn(cmd, ['tunnel', '--url', `http://localhost:${PORT}`], {
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let foundUrl = false;

  const handleOutput = (data) => {
    const text = data.toString();
    const match = text.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
    if (match && !foundUrl) {
      foundUrl = true;
      const url = match[0];
      console.log('\n' + '='.repeat(64));
      console.log('🚀 CLOUDFLARE TUNNEL ĐÃ SẴN SÀNG HOẠT ĐỘNG!');
      console.log(`🌐 Public HTTPS URL: \x1b[32m\x1b[1m${url}\x1b[0m`);
      console.log('🔒 Bảo mật SSL miễn phí, chống DDoS bởi Cloudflare.');
      console.log('🔗 Bạn có thể dùng URL này cho Discord OAuth2 Redirect hoặc truy cập từ xa.');
      console.log('='.repeat(64) + '\n');
    }
  };

  child.stdout.on('data', handleOutput);
  child.stderr.on('data', handleOutput);

  child.on('close', (code) => {
    console.log(`Cloudflare Tunnel đã dừng (exit code ${code}).`);
  });

  process.on('SIGINT', () => {
    child.kill();
    process.exit(0);
  });
}

startTunnel();
