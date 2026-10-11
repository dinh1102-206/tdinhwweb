# 🔐 BẢO MẬT & VẬN HÀNH — tdintasked

Tài liệu này ghi lại các lỗ hổng đã được vá trong đợt rà soát bảo mật và **những việc bạn phải tự làm**
(không thể tự động hoá vì cần quyền trên Discord/Cloudflare/Link4M).

---

## 1. VIỆC BẮT BUỘC LÀM NGAY (rotate credential)

Các token/secret dưới đây **từng nằm dạng văn bản rõ trong source hoặc trong thư mục `data/`**,
nên phải coi như đã bị lộ. Hãy tạo mới và thay thế:

| Credential | Nơi tạo mới | Ghi chú |
|---|---|---|
| **Discord Bot Token** | Discord Developer Portal → Bot → Reset Token | Token cũ từng hardcode trong `server.js` và `services/botVrService.js`. Sau khi có token mới, nhập ở Admin Panel hoặc `DISCORD_BOT_TOKEN` trong `.env`. |
| **Discord Client Secret** | Developer Portal → OAuth2 → Reset Secret | Secret cũ nằm trong `.env` (file này không bị commit nhưng vẫn nên đổi). |
| **Cloudflare Turnstile Secret Key** | Cloudflare Dashboard → Turnstile → Rotate | Secret cũ bị "mã hoá" bằng salt nằm cùng file + ghi cả trong comment. |
| **Link4M API Key** | link4m.co → API | Key cũ hardcode trong `services/link4mService.js` và `.env.example`. Điền key mới vào `LINK4M_API_KEY`. |
| **Discord User Token** của các tài khoản đang treo | Đổi mật khẩu Discord để token cũ vô hiệu | Token user từng lưu văn bản rõ trong `data/sessions.json`. |

Sau khi rotate, chạy thêm một lần để chắc chắn dữ liệu cục bộ sạch credential:

```bash
npm run rotate-credentials
```

Lệnh này sẽ: xoá `discordBotToken` trong `data/settings.json`, xoá token bot trong `data/bot_vr.json`,
**sinh lại `authToken` cho mọi user** (token cũ không dùng được nữa) và xoá `data/web_sessions.json`
(huỷ toàn bộ phiên đăng nhập cũ).

---

## 2. CẤU HÌNH BẮT BUỘC TRƯỚC KHI DEPLOY

```env
NODE_ENV=production
SESSION_SECRET=<chuỗi ngẫu nhiên >= 32 ký tự>   # bắt buộc, nếu yếu/mặc định server sẽ từ chối chạy
APP_URL=https://ten-mien-cua-ban
DISCORD_REDIRECT_URI=https://ten-mien-cua-ban/auth/discord/callback
ALLOWED_ORIGINS=https://ten-mien-cua-ban       # chỉ origin này được gọi API kèm credentials
DISCORD_BOT_TOKEN=<token moi>                  # không còn hardcode trong source
LINK4M_API_KEY=<key moi>
```

Tạo `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Kiểm tra nhanh mã nguồn trước khi push:

```bash
npm run check     # kiểm tra cú pháp toàn bộ server + client
```

**Tuyệt đối không commit** `.env`, `data/*.json`, `firebase-key*.json` (`.gitignore` đã chặn sẵn).

---

## 3. NHỮNG GÌ ĐÃ ĐƯỢC VÁ TRONG ĐỢT NÀY

### Bảo mật
- Bỏ toàn bộ secret hardcode: bot token (`server.js`, `services/botVrService.js`), Link4M key
  (`services/link4mService.js`), "vault" Turnstile giả (`services/cloudflareService.js`).
- `/auth/demo` và `/auth/demo-user` **chỉ tồn tại khi `NODE_ENV !== 'production'`** — trước đây
  bất kỳ ai mở link này cũng thành Super Owner.
- **Không còn auth token trong URL**: OAuth2 callback phát hành `login_code` dùng một lần (hết hạn 2 phút)
  rồi đổi lấy token qua `POST /api/auth/exchange`. Server cũng không nhận `?token=` nữa.
- `POST /api/upload-image`: thêm `requireAuth`, giới hạn 8MB, chặn SVG, kiểm tra magic bytes
  (trước đây upload ẩn danh + SVG → stored XSS).
- Feature gate trả phí được kiểm tra **ở server** cho `status`, `console`, `autobot`, `sniper`, `ngon`,
  `changer`, `webhook`, `checker`, `obfuscator` (trước đây chỉ khoá ở React).
- Bot VR và Sniper không còn là tiến trình dùng chung: Bot VR tách runner theo từng người dùng,
  Sniper gắn với người khởi chạy và không lộ token/log của người khác.
- Log console tách theo chủ sở hữu (`ownerId`): người dùng chỉ xem/xoá log của chính mình.
- `/api/admin/users` và `/api/admin/credits` không trả về `authToken` nữa.
- Đổi Bot Token / Turnstile Secret trong Admin Panel yêu cầu quyền **Super Owner**.
- CORS chỉ phản chiếu origin trong `ALLOWED_ORIGINS`/`APP_URL`; cookie phiên bật `Secure` ở production
  và bị từ chối khởi động nếu `SESSION_SECRET` yếu.
- Rate limit in-memory cho các endpoint nhạy cảm (auth, upload, obfuscate, check token, webhook, sniper...).
- Link4M: điểm chỉ được cộng sau khi token **thực sự đi qua trang xác minh** của máy chủ
  (`completed === true`) và mỗi token chỉ cộng một lần → không còn farm điểm bằng
  `generate → verify-manual`.
- `POST /api/purchase` **không tự cộng credit** nữa (chưa có cổng thanh toán): chỉ ghi nhận yêu cầu,
  thông báo cho Admin qua webhook và trả về mã đơn.
- Firestore: dùng `FieldValue.increment` cho credit, chỉ lưu `tokenPreview` thay vì token thô.

### Ổn định & chất lượng
- Discord Gateway: backoff luỹ thừa có trần, tối đa 25 lần rồi dừng; chỉ giữ một timer reconnect;
  chặn mở trùng socket; heartbeat interval không còn bị "mồ côi"; session bot gửi REST kèm tiền tố `Bot `.
- Rate limit 429 khi spam: tạm dừng gửi 30s thay vì tiếp tục bắn.
- Thêm timeout cho toàn bộ `fetch`/`https.request` ra ngoài (Discord, Cloudflare, webhook, Link4M).
- Ghi file JSON kiểu atomic (`data/*.json`), ghi session có debounce, `writeDb` không còn chặn event loop.
- `services/tokenChanger.js`: **xác minh token mới trước khi logout token cũ** (trước đây logout trước →
  token mới hỏng là mất token cũ), chạy song song có giới hạn, mỗi request có timeout.
- Sniper: giới hạn số proxy/username, chặn webhook không phải Discord (SSRF), trần sinh username 20.000
  thay vì 10.000.000 vòng đồng bộ trên main thread.
- Client: kiểm tra `res.ok` trước khi báo thành công, sửa `PUT /api/sessions/:id` (không tồn tại) thành
  `POST /api/sessions/:id/update`, chặn crash khi state Bot VR `undefined`, bỏ side effect trong
  updater `setState`, debounce kiểm tra invite, chỉ gắn `Authorization` khi gọi đúng backend.
- Dọn dead code: toàn bộ `views/*.html` và `public/js/{shell,snow,cursor}.js` (UI cũ đã bị React thay thế).
- Thêm `.dockerignore` (image không còn chứa `.env` và `data/`), Dockerfile chạy bằng user `node`.
- Thêm `npm run check` để kiểm tra cú pháp trước khi deploy.

---

## 4. LƯU Ý VỀ DỮ LIỆU

- `data/*.json` là nguồn dữ liệu chính (JSON cục bộ). Trên Render free tier ổ đĩa là **ephemeral**:
  mỗi lần deploy/restart dữ liệu cục bộ sẽ mất. Nếu cần bền vững, hãy dùng volume/ổ đĩa gắn ngoài
  hoặc chuyển hẳn sang Firestore (hiện Firestore chỉ là bản sao).
- Token user vẫn được lưu văn bản rõ trong `data/sessions.json` (cần thiết để kết nối lại Gateway).
  Hãy bảo vệ thư mục `data/` ở tầng hệ điều hành (quyền truy cập, backup mã hoá).
