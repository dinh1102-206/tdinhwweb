# 🚀 HƯỚNG DẪN DEPLOY TDINTASKED · TDINH AUTOMATION V2.0

Trang web đã được cấu hình tối ưu sẵn sàng deploy ngay lên bất kỳ nền tảng nào: **Render.com**, **Railway.app**, **Fly.io**, hoặc **VPS riêng (PM2 / Docker)**.

---

## 0. ⚠️ BẮT BUỘC: ROTATE SECRET TRƯỚC KHI PUSH

Các token/secret sau **từng nằm dạng văn bản rõ trong source** nên phải tạo mới trước khi đưa code lên GitHub:

1. **Discord Bot Token** → Developer Portal → Bot → *Reset Token* (token cũ hardcode trong `server.js` và `services/botVrService.js`).
2. **Discord Client Secret** → Developer Portal → OAuth2 → *Reset Secret*.
3. **Cloudflare Turnstile Secret Key** → Cloudflare Dashboard → Turnstile → Rotate.
4. **Link4M API Key** → link4m.co → tạo key mới (key cũ hardcode trong `services/link4mService.js`).
5. **Discord User Token** của các tài khoản đang treo → đổi mật khẩu Discord để vô hiệu token cũ.

Sau đó chạy `npm run rotate-credentials` để dọn credential còn lại trong `data/`, và `npm run check` để kiểm tra cú pháp.

Chi tiết đầy đủ: xem [SECURITY.md](SECURITY.md).

---

## 1. ĐẨY LÊN GITHUB (GIT PUSH)

Mở Terminal / PowerShell tại thư mục dự án và chạy các lệnh:

```bash
# 1. Khởi tạo Git repository (nếu chưa có)
git init

# 2. Thêm tất cả file mã nguồn đã build
git add .

# 3. Tạo commit đầu tiên
git commit -m "feat: TDINTASKED v2.0 - Super Owner, VR Status, Obfuscator, AMOLED Dark Neya theme"

# 4. Đổi tên nhánh sang main
git branch -M main

# 5. Liên kết tới GitHub Repository của bạn:
# (Thay YOUR_USERNAME và YOUR_REPO bằng tài khoản của bạn)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# 6. Đẩy code lên GitHub
git push -u origin main
```

---

## 2. DEPLOY LÊN RENDER.COM (KHUYÊN DÙNG - MIỄN PHÍ)

1. Truy cập [https://dashboard.render.com/](https://dashboard.render.com/) và đăng nhập.
2. Bấm **New +** → chọn **Web Service**.
3. Chọn GitHub repository vừa đẩy lên (`Connect a repository`).
4. Điền các thông số:
   - **Name**: `tdintasked` (hoặc tên tùy thích)
   - **Region**: Singapore (gần Việt Nam, độ trễ thấp nhất)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. **Cấu hình Biến môi trường (Environment Variables)**:
   - `DISCORD_CLIENT_ID`: ID Ứng dụng Discord của bạn
   - `DISCORD_CLIENT_SECRET`: Secret Ứng dụng Discord của bạn
   - `DISCORD_REDIRECT_URI`: `https://<ten-mien-render-cua-ban>.onrender.com/auth/discord/callback`
   - `SESSION_SECRET`: `nhap_chuoi_bi_mat_ngau_nhien_dai_o_day`
   - `ADMIN_IDS`: `1511259341532041368,917844743369658418` (Super Owner đã được code cố định, có thể thêm admin phụ phân tách bằng dấu phẩy)
   - `NODE_ENV`: `production` (**bắt buộc** — tự tắt `/auth/demo*` và bật Secure cookie)
   - `APP_URL`: `https://<ten-mien-render-cua-ban>`
   - `ALLOWED_ORIGINS`: danh sách origin được gọi API kèm credentials (mặc định chỉ same-origin)
   - `DISCORD_BOT_TOKEN`: bot token **mới** (không còn hardcode trong source)
   - `LINK4M_API_KEY`: key **mới** (nếu dùng tính năng vượt link nhận Points)
   - `CLOUDFLARE_TURNSTILE_SITE_KEY` / `CLOUDFLARE_TURNSTILE_SECRET_KEY`: nếu dùng Turnstile
6. Bấm **Create Web Service** → Đợi 1-2 phút là trang web online!
7. **Lưu ý Discord Developer Portal**:
   - Truy cập [Discord Developer Portal](https://discord.com/developers/applications) → Chọn ứng dụng của bạn.
   - Tab **OAuth2** → **Redirects** → Bấm **Add Redirect** và paste link:
     `https://<ten-mien-render-cua-ban>.onrender.com/auth/discord/callback`
   - Bấm **Save Changes**.

---

## 3. DEPLOY BẰNG DOCKER HOẶC VPS RIÊNG

Dự án đã tích hợp sẵn `Dockerfile` đa nền tảng có sẵn Node.js và Python3:

```bash
# Build image
docker build -t tdintasked:latest .

# Run container port 3000
docker run -d --name tdintasked -p 3000:3000 --env-file .env tdintasked:latest
```

Hoặc chạy trực tiếp trên VPS với PM2:
```bash
npm install
npm run build
pm2 start server.js --name "tdintasked"
pm2 save
pm2 startup
```

---

## 4. TÀI KHOẢN ADMIN & SUPER OWNER GỐC
Hệ thống tự động kích hoạt **SUPER OWNER ROOT** cho 2 Discord ID:
- **`1511259341532041368`**
- **`917844743369658418`**

Quyền lợi:
- Credit vô hạn: **`999,999,999 💎`**
- Toàn quyền truy cập tab **Admin Root Panel** trên Dashboard: xem tất cả người dùng, thêm/bớt credit và cấp/thu hồi quyền Admin cho các Discord ID khác.
