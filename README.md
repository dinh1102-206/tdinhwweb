# Winter Portal — Dang nhap Discord + He thong Credit

Website Node.js/Express: dang nhap bang **Discord OAuth2** (chuan, khong dung user
token/self-bot), tang credit mien phi khi dang ky lan dau, cho phep mua them credit,
giao dien **theme mua dong** (tuyet roi, kinh mo glassmorphism, con tro tuy chinh,
hieu ung hover chuyen nghiep). Sau khi dang nhap, nguoi dung thay khu vuc rieng de
ban gan code cua minh vao.

## 1. Tao Discord Application

1. Vao https://discord.com/developers/applications → **New Application**.
2. Vao tab **OAuth2** → copy **Client ID** va **Client Secret**.
3. O muc **Redirects**, them: `http://localhost:3000/auth/discord/callback`
   (khi deploy that, doi thanh domain that: `https://ten-mien-cua-ban.com/auth/discord/callback`).

## 2. Cai dat

```bash
cd discord-winter-app
npm install
cp .env.example .env
```

Mo file `.env` va dien:

```
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
DISCORD_REDIRECT_URI=http://localhost:3000/auth/discord/callback
SESSION_SECRET=mot-chuoi-ngau-nhien-that-dai
FREE_SIGNUP_CREDITS=50
```

## 3. Chay thu

```bash
npm start
```

Mo trinh duyet: http://localhost:3000

## 4. Cau truc thu muc

```
server.js              # Toan bo route: OAuth2, dashboard, API credit
db.js                  # Luu user + credit vao data/users.json (demo)
views/login.html        # Trang dang nhap
views/dashboard.html    # Trang sau khi dang nhap: credit, mua goi, iframe app
public/css/style.css     # Theme mua dong (tuyet, kinh mo, nut bam)
public/js/snow.js        # Hieu ung tuyet roi tren canvas
public/js/cursor.js      # Con tro tuy chinh (cham sang + vong tron muot)
custom-app/index.html    # <-- THAY THE FILE NAY BANG CODE CUA BAN
```

## 5. Them code rieng cua ban vao sau khi dang nhap

Sau khi nguoi dung dang nhap thanh cong, dashboard se nhung (`<iframe>`) noi dung
tu route `/app`, route nay phuc vu file `custom-app/index.html` va **da duoc bao
ve boi middleware `requireAuth`** — ai chua dang nhap se khong xem duoc.

- Xoa noi dung demo trong `custom-app/index.html`, dan code HTML/CSS/JS that cua ban vao.
- Neu code cua ban co nhieu file (anh, script rieng...), dat chung trong thu muc
  `custom-app/` va tham chieu qua duong dan `/app-assets/ten-file.js`.
- Neu ban muon nhung code cua ban truc tiep vao trang dashboard thay vi qua iframe
  (vi du de dung chung session/cookie), mo `views/dashboard.html` va thay the phan
  `<div class="app-frame-wrap">...</div>` bang HTML cua ban, roi lay du lieu qua
  `fetch('/api/me')`.

## 6. Ve he thong credit / mua credit

- `db.js` luu credit trong file `data/users.json` — du cho demo hoac vai tram
  nguoi dung. Len production that, nen doi sang SQLite/Postgres.
- Danh sach goi credit sua trong `CREDIT_PACKAGES` o `server.js`.
- **Quan trong:** endpoint `POST /api/purchase` hien tai la **DEMO** — no cong
  credit ngay lap tuc, KHONG qua cong thanh toan that. Truoc khi dua len that,
  ban can noi voi mot cong thanh toan that (Stripe, VNPay, Momo, PayOS...):
  1. Tao phien thanh toan tuong ung voi so tien cua goi.
  2. Redirect nguoi dung sang trang thanh toan cua cong do.
  3. Dung **webhook** cua cong thanh toan bao "da thanh toan thanh cong" thi moi
     goi `db.addCredits()` — khong cong credit ngay khi nguoi dung bam nut mua
     (neu khong ai cung "mua duoc" ma khong tra tien that).

## 7. Trien khai (deploy)

- Co the deploy len bat ky host Node nao (Render, Railway, VPS, Vercel-serverless
  can chinh lai session store...).
- Nho doi `DISCORD_REDIRECT_URI` trong `.env` **va** trong Discord Developer Portal
  sang domain that khi len production.
- Doi `SESSION_SECRET` thanh chuoi ngau nhien, khong dung gia tri mac dinh.
- Neu chay sau proxy/HTTPS that, bat `cookie.secure = true` trong `server.js`.
