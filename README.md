# tdintasked — Discord Automation & 24/7 Presence

Nền tảng tự động hóa Discord nâng cao dành riêng cho cá nhân và cộng đồng. Khác với các bot thông thường, tdintasked cung cấp hệ thống quản lý Token (User Token & Self-bot), cho phép người dùng khai thác tối đa tính năng ẩn của Discord.

## Các tính năng chính

*   **Token Manager & Checker Pro**: Quản lý nhiều tài khoản (User Token) song song. Kiểm tra trạng thái Live/Dead, nạp/xóa tức thời, hỗ trợ kiểm tra Nitro, 2FA, phone.
*   **Voice 24/7 Vĩnh Cửu**: Cơ chế giữ kết nối Voice trên máy chủ đám mây, chống rớt mạng. Tài khoản sáng mic liên tục kể cả khi bạn tắt máy.
*   **Rich Presence & Meta VR Status**: Giả lập trạng thái Rich Presence nâng cao (Game, Spotify, VS Code) và thiết bị Meta Quest VR. Cho phép xoay vòng hình ảnh và trạng thái tự động.
*   **Server Scraper & Extractor**: Trích xuất cây thư mục kênh (Category, Voice, Text) và phân cấp Role từ Server dưới dạng chuẩn JSON chỉ trong vài giây.
*   **Treo Trụ & Treo Ngôn Engine**: Tự động gửi tin nhắn, xoay vòng câu thoại thông minh với kiểm soát rate-limit an toàn.
*   **Mã Hóa & Obfuscator**: Công cụ mã hóa code Python/JS tích hợp, chống dịch ngược mã nguồn của bạn.

> ⚠️ **LƯU Ý:** Việc sử dụng User Token / Self-bot vi phạm Điều khoản dịch vụ (ToS) của Discord. Người dùng tự chịu rủi ro khi sử dụng tính năng Token Manager và Automation bằng tài khoản cá nhân.

## 1. Cài đặt

```bash
cd Discord-Winter-Voice
npm install
cd client
npm install
cd ..
cp .env.example .env
```

Mở file `.env` và điền:

```
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
DISCORD_REDIRECT_URI=http://localhost:3000/auth/discord/callback
SESSION_SECRET=mot-chuoi-ngau-nhien-that-dai
```

## 2. Chạy thử

Chạy Backend:
```bash
node server.js
```

Chạy Frontend (React):
```bash
cd client
npm run dev
```

Mở trình duyệt: http://localhost:5173

## 3. Kiến trúc hệ thống
*   **Frontend**: React, Vite, Lucide-react, CSS (Theme Neumorphism/Glassmorphism).
*   **Backend**: Express.js, session middleware, Discord OAuth2. Tích hợp upload đa CDN (Catbox, Litterbox).
*   **Cloud API**: Hệ thống giả lập Gateway V10 giữ kết nối Voice và Status.
