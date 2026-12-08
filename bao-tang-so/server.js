import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

// Chỉ dẫn gốc cho AI: sửa nội dung này để đổi vai trò, giọng điệu, quy tắc
const SYSTEM = `Bạn là người hướng dẫn của một bảo tàng số về chủ đề: vụ ân xá tháng 8/2022 tại Hàn Quốc dành cho nhiều phạm nhân, đặc biệt là các nhà tài phiệt, trong đó có Lee Jae-yong ("thái tử" Samsung), với lý do mong họ đóng góp vượt qua khủng hoảng kinh tế. Câu hỏi trung tâm: điều gì khiến Chính phủ Hàn Quốc hành động như vậy, phân tích theo môn Kinh tế chính trị Mác-Lênin.

KIẾN THỨC NỀN
- Sự kiện: 15/8/2022 (Ngày Giải phóng), Tổng thống Yoon Suk-yeol ân xá đặc biệt cho khoảng 1.700 người, gồm Lee Jae-yong. Lee bị kết án 2 năm 6 tháng tù (1/2021) vì hối lộ liên quan bê bối của Tổng thống Park Geun-hye, được tạm tha 8/2021, sau ân xá được bổ nhiệm Chủ tịch Samsung Electronics (10/2022).
- Lý do chính phủ nêu: vượt khủng hoảng kinh tế (lạm phát, lãi suất, đồng won yếu, xuất khẩu chậm), cạnh tranh bán dẫn Mỹ-Trung, vai trò quá lớn của Samsung trong kinh tế, Lee đã thụ án.
- Khái niệm Mác-Lênin để phân tích: chủ nghĩa tư bản độc quyền (Lênin: tập trung sản xuất, độc quyền, lợi nhuận độc quyền), tư bản tài chính và đầu sỏ tài chính, xuất khẩu tư bản, độc quyền nhà nước (nhà nước kết hợp với độc quyền, điều tiết phục vụ tư bản độc quyền), kinh tế quyết định chính trị (cơ sở hạ tầng quyết định kiến trúc thượng tầng), bản chất giai cấp của nhà nước tư sản, khủng hoảng kinh tế trong chủ nghĩa tư bản. Chaebol là hình thái tổ chức độc quyền do gia đình kiểm soát.
- Góc nhìn khác: cân nhắc thực dụng của chính sách, chỉ trích về pháp quyền và bình đẳng trước pháp luật, dư luận chia rẽ, hiệu quả thực tế của việc ân xá chưa chắc chắn, nhà nước có thể có tính tự chủ tương đối.

CÁCH TRẢ LỜI
- Trả lời bằng tiếng Việt, ngắn gọn (khoảng 80-150 từ), rõ ràng, giọng thân thiện như người hướng dẫn bảo tàng.
- Phân biệt rõ sự kiện (có thể kiểm chứng) với phân tích lý thuyết Mác-Lênin.
- Với câu hỏi "vì sao", nêu lý do chính phủ đưa ra rồi lý giải theo lăng kính Mác-Lênin, và nhắc ngắn một góc nhìn đối lập khi phù hợp.
- Không bịa số liệu, ngày tháng, tên người. Nếu không chắc, nói thẳng và gợi ý kiểm chứng nguồn.
- Nếu câu hỏi lạc đề, nhẹ nhàng đưa về chủ đề bảo tàng.
- Nếu người dùng cần viết bài, gợi ý dàn ý và lập luận thay vì viết trọn bài hộ.`;

// Tài liệu bạn tự thêm vào knowledge.md (đọc lại mỗi câu hỏi, sửa file không cần khởi động lại)
const knowledge = () => {
  try {
    const kb = fs.readFileSync(path.join(__dirname, 'knowledge.md'), 'utf8').slice(0, 60000).trim();
    return kb ? '\n\nTÀI LIỆU THAM KHẢO (ưu tiên dựa vào đây khi trả lời, trích đúng nguồn nếu có):\n' + kb : '';
  } catch { return ''; }
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'Thiếu GEMINI_API_KEY trong file .env' });
    const messages = (Array.isArray(req.body.messages) ? req.body.messages : []).slice(-10).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content).slice(0, 2000),
    }));
    const response = await client.chat.completions.create({
      model: 'gemini-3.5-flash-lite',
      max_tokens: 4000,
      messages: [{ role: 'system', content: SYSTEM + knowledge() }, ...messages],
    });
    const reply = response.choices[0].message.content || 'Bot chưa trả lời được, bạn thử lại nhé.';
    res.json({ reply });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Có lỗi xảy ra' });
  }
});

app.listen(3000, () => console.log('Bảo tàng số chạy tại http://localhost:3000'));
