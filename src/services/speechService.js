import { API_BASE } from "./apiClient";

const audioCache = new Map();
let currentAudio = null;

function fallbackSpeech(text, slow = false) {
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = slow ? 0.68 : 0.92;
      window.speechSynthesis.speak(utter);
    }
  } catch {}
}

/**
 * Phát âm tiếng Anh 2 tầng:
 * - Từ đơn: ưu tiên audio MP3 bản xứ thật từ Free Dictionary API (qua Backend proxy, cache RAM)
 * - Câu dài / tốc độ chậm / khi chưa có MP3: dùng Web Speech API mượt mà
 */
export async function speakEnglish(text, slow = false) {
  const cleaned = (text || "").trim();
  if (!cleaned) return;

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio = null;
    } catch {}
  }

  const isSingleWord = !slow && /^[a-zA-Z-]{2,32}$/.test(cleaned);
  if (isSingleWord) {
    const key = cleaned.toLowerCase();
    try {
      let url = audioCache.get(key);
      if (url === undefined) {
        const res = await fetch(`${API_BASE}/api/v1/ai/dictionary/${encodeURIComponent(key)}`);
        const data = await res.json().catch(() => null);
        url = data?.audioUrl || "";
        audioCache.set(key, url);
      }
      if (url) {
        const audio = new Audio(url);
        currentAudio = audio;
        await audio.play();
        return;
      }
    } catch {
      // Fallback sang Web Speech API nếu audio lỗi
    }
  }

  fallbackSpeech(cleaned, slow);
}
