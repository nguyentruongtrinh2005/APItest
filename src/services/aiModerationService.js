// Kiểm duyệt nội dung bình luận/đánh giá.
// Ưu tiên Gemini API (free tier); không có GEMINI_API_KEY hoặc lỗi mạng
// thì fallback sang bộ lọc từ cấm để demo luôn chạy được.

const BANNED_WORDS = [
  "đồ ngu",
  "ngu ngốc",
  "vô học",
  "mất dạy",
  "lừa đảo",
  "rác rưởi",
  "đồ chó",
  "khốn nạn",
  "đểu",
  "cút",
  "vcl",
  "vkl",
  "dm",
  "đm",
  "cc",
  "clgt",
];

const moderateWithWordlist = (text) => {
  const lower = ` ${text.toLowerCase()} `;

  const found = BANNED_WORDS.filter((word) =>
    lower.includes(` ${word} `) || lower.includes(`${word},`) || lower.includes(`${word}.`)
  );

  if (found.length > 0) {
    return {
      flagged: true,
      reason: `Chứa từ ngữ không phù hợp: ${found.join(", ")} (bộ lọc từ khóa)`,
    };
  }

  return { flagged: false, reason: "" };
};

const moderateWithGemini = async (text) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const prompt = `Bạn là hệ thống kiểm duyệt bình luận cho website bán giày.
Phân tích bình luận sau và trả lời CHỈ bằng JSON đúng định dạng:
{"flagged": true/false, "reason": "lý do ngắn gọn bằng tiếng Việt, để trống nếu không vi phạm"}

Đánh dấu flagged=true nếu bình luận: chửi bới, xúc phạm, tục tĩu, spam, quảng cáo, lừa đảo, thông tin cá nhân.
Bình luận chê sản phẩm một cách lịch sự KHÔNG bị coi là vi phạm.

Bình luận: "${text.replace(/"/g, '\\"')}"`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API lỗi: ${res.status}`);
  }

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!raw) {
    throw new Error("Gemini không trả về kết quả");
  }

  const parsed = JSON.parse(raw);

  return {
    flagged: Boolean(parsed.flagged),
    reason: parsed.flagged ? `${parsed.reason || "Nội dung vi phạm"} (AI Gemini)` : "",
  };
};

export const moderateContent = async (text) => {
  if (process.env.GEMINI_API_KEY) {
    try {
      return await moderateWithGemini(text);
    } catch (error) {
      console.error("AI moderation lỗi, dùng bộ lọc từ khóa:", error.message);
    }
  }

  return moderateWithWordlist(text);
};
