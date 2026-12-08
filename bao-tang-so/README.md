# Bảo tàng số: Ân xá nhà tài phiệt Hàn Quốc 2022

## Chạy trên máy
1. Cài Node.js 18 trở lên.
2. Sao chép `.env.example` thành `.env`, dán khóa Gemini API vào `GEMINI_API_KEY`.
3. Chạy `npm install` (lần đầu), rồi `npm start`.
4. Mở http://localhost:3000

## Các file chính
- `public/index.html`: giao diện bảo tàng và khung chat.
- `server.js`: máy chủ, gọi Gemini. Biến `SYSTEM` là chỉ dẫn gốc cho AI.
- `knowledge.md`: tài liệu bạn dán thêm cho AI (số liệu, trích giáo trình, câu trả lời mẫu).

## Đưa lên GitHub
File `.env` nằm trong `.gitignore` nên khóa API không bị đẩy lên.
GitHub Pages không chạy được `server.js`; chatbox chỉ hoạt động khi chạy local hoặc deploy server (Render, Railway...).
