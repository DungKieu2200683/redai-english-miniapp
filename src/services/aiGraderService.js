import { apiRequest } from "./apiClient";

export const WRITING_PROMPTS = [
  {
    id: "w-intro",
    topic: "Giao tiếp hàng ngày",
    title: "Giới thiệu bản thân và công việc",
    instruction: "Viết 2–4 câu tiếng Anh giới thiệu tên, công việc hiện tại và mục tiêu học tiếng Anh của bạn.",
    sample: "Hi, I am Dung and I work in technology. I practice English every day to communicate confidently with international partners.",
    keywords: ["work", "english", "practice", "learn", "goal", "job", "name", "am"],
  },
  {
    id: "w-email",
    topic: "Tiếng Anh công sở",
    title: "Xin dời lịch họp lịch sự",
    instruction: "Viết 2–3 câu tiếng Anh nhắn đồng nghiệp xin dời cuộc họp sang 3 giờ chiều mai.",
    sample: "Hi team, could we reschedule our meeting to 3 PM tomorrow? I have an urgent client call this afternoon. Thank you for understanding.",
    keywords: ["meeting", "tomorrow", "reschedule", "please", "thank", "pm", "could"],
  },
  {
    id: "w-routine",
    topic: "IELTS Speaking Part 1",
    title: "Thói quen buổi sáng của bạn",
    instruction: "Mô tả ngắn gọn 2–4 câu về thói quen buổi sáng thường ngày của bạn (dùng thì Hiện tại đơn).",
    sample: "I usually wake up at 6:30 AM and drink a cup of coffee. After that, I review English vocabulary for fifteen minutes before starting work.",
    keywords: ["usually", "morning", "wake", "coffee", "work", "every", "after"],
  },
];

export const DICTATION_ITEMS = [
  {
    id: "d1",
    level: "Cơ bản",
    sentence: "I practice English every morning to improve my speaking skills.",
    meaning: "Tôi luyện tiếng Anh mỗi sáng để cải thiện kỹ năng nói.",
  },
  {
    id: "d2",
    level: "Công sở",
    sentence: "Could you please send me the updated report before five o'clock?",
    meaning: "Bạn có thể gửi cho tôi bản báo cáo cập nhật trước 5 giờ được không?",
  },
  {
    id: "d3",
    level: "Giao tiếp",
    sentence: "Consistent daily practice is the fastest way to become fluent.",
    meaning: "Luyện tập đều đặn mỗi ngày là cách nhanh nhất để nói trôi chảy.",
  },
];

/**
 * Chấm điểm bài viết tiếng Anh (ưu tiên Backend AI nếu có, fallback bộ phân tích ngữ pháp & từ vựng chuẩn)
 */
export async function evaluateWritingWithAI({ promptItem, text, token }) {
  const cleaned = (text || "").trim();
  if (!cleaned) throw new Error("EMPTY");

  // Thử gọi Backend AI endpoint nếu dự án đã bật
  if (token) {
    try {
      const remote = await apiRequest("/api/v1/ai/evaluate-writing", {
        method: "POST",
        token,
        auth: true,
        body: { promptId: promptItem.id, prompt: promptItem.instruction, answer: cleaned },
      });
      if (typeof remote?.score === "number") return remote;
    } catch {
      // Fallback sang AI Grader nội bộ chạy mượt tức thì
    }
  }

  const words = cleaned.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const issues = [];
  let grammarScore = 8.8;
  let vocabScore = 7.5;
  let clarityScore = 8.0;

  if (wordCount < 8) {
    issues.push("Câu còn khá ngắn (dưới 8 từ). Hãy mở rộng thêm 1–2 ý để diễn đạt đầy đủ hơn.");
    clarityScore -= 2.2;
    vocabScore -= 1.2;
  } else if (wordCount >= 18) {
    vocabScore += 1.0;
    clarityScore += 0.8;
  }

  if (/^[a-z]/.test(cleaned)) {
    issues.push("Chữ cái đầu câu nên viết hoa.");
    grammarScore -= 0.7;
  }
  if (!/[.!?]$/.test(cleaned)) {
    issues.push("Thiếu dấu chấm câu (. / ? / !) ở cuối đoạn.");
    grammarScore -= 0.5;
  }
  if (/\bi\b/.test(cleaned)) {
    issues.push("Đại từ 'I' (tôi) luôn phải viết hoa trong mọi vị trí của câu.");
    grammarScore -= 1.0;
  }
  if (/\b(he|she|it)\s+don't\b/i.test(cleaned)) {
    issues.push("Chủ ngữ ngôi 3 số ít (he/she/it) phải dùng 'doesn't' thay vì 'don't'.");
    grammarScore -= 1.5;
  }
  if (/\bi\s+am\s+(go|work|study|like|want|have)\b/i.test(cleaned)) {
    issues.push("Không dùng 'am' trực tiếp trước động từ nguyên mẫu (ví dụ: dùng 'I work' thay vì 'I am work').");
    grammarScore -= 1.5;
  }

  const lower = cleaned.toLowerCase();
  const matchedKeywords = promptItem.keywords.filter((k) => lower.includes(k));
  if (matchedKeywords.length >= 2) {
    vocabScore = Math.min(9.5, vocabScore + 0.8);
  } else {
    issues.push("Nên bổ sung thêm từ vựng sát chủ đề hơn (ví dụ: " + promptItem.keywords.slice(0, 3).join(", ") + ").");
    vocabScore -= 0.8;
  }

  grammarScore = Math.max(4, Math.min(10, Number(grammarScore.toFixed(1))));
  vocabScore = Math.max(4, Math.min(10, Number(vocabScore.toFixed(1))));
  clarityScore = Math.max(4, Math.min(10, Number(clarityScore.toFixed(1))));
  const score = Number(((grammarScore + vocabScore + clarityScore) / 3).toFixed(1));

  return {
    score,
    grammarScore,
    vocabScore,
    clarityScore,
    issues: issues.length > 0 ? issues : ["Cấu trúc câu rõ ràng, ngữ pháp cơ bản tốt và đúng trọng tâm chủ đề!"],
    suggestedVersion: promptItem.sample,
  };
}

/**
 * AI Chấm điểm Nghe & Chép Chính Tả (so khớp từng từ)
 */
export function evaluateDictation(targetSentence, userInput) {
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const expected = norm(targetSentence);
  const actual = norm(userInput || "");
  const actualSet = new Set(actual);

  let matched = 0;
  const tokens = expected.map((word, idx) => {
    const ok = actual[idx] === word || actualSet.has(word);
    if (ok) matched += 1;
    return { word, ok };
  });

  const accuracy = expected.length > 0 ? Math.round((matched / expected.length) * 100) : 0;
  return {
    accuracy,
    score: Number(((accuracy / 100) * 10).toFixed(1)),
    matched,
    total: expected.length,
    tokens,
  };
}
