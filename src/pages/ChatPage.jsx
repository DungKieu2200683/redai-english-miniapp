import React, { useEffect, useRef, useState } from "react";
import { apiRequest } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";
import redaiLogo from "../assets/redai-logo.jpg";

const CHAT_TOPICS = [
  { id: "free", label: "Tự do" },
  { id: "travel", label: "Du lịch" },
  { id: "work", label: "Công việc" },
  { id: "food", label: "Ẩm thực" },
];

const QUICK_SUGGESTIONS = [
  "Tell me about yourself",
  "What do you like?",
  "How's your day?",
];

function IconMic({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  );
}

function IconTranslate() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconBulb() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  );
}

function IconSend() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

export default function ChatPage() {
  const [topic, setTopic] = useState("free");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  // Voice & interactive helpers
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceLang, setVoiceLang] = useState("en-US"); // en-US | vi-VN
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState(QUICK_SUGGESTIONS);
  const [translatedIds, setTranslatedIds] = useState({});
  const [copiedId, setCopiedId] = useState("");

  const recognitionRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, showSuggestions]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {}
    };
  }, []);

  function startOrStopVoice() {
    setVoiceNote("");
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote("Trình duyệt/WebView hiện tại chưa hỗ trợ thu âm trực tiếp. Anh vẫn có thể dùng bàn phím giọng nói của điện thoại hoặc gõ tin nhắn.");
      return;
    }

    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = voiceLang;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;

      let finalTranscript = "";
      rec.onstart = () => setListening(true);
      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) finalTranscript += piece;
          else interim += piece;
        }
        setInput((finalTranscript || interim).trim());
      };
      rec.onerror = (ev) => {
        setListening(false);
        if (ev?.error === "not-allowed") {
          setVoiceNote("Vui lòng cấp quyền Micro để luyện nói bằng giọng nói.");
        } else if (ev?.error !== "no-speech") {
          setVoiceNote("Chưa thu được giọng nói. Hãy thử bấm Micro lại nhé.");
        }
      };
      rec.onend = () => {
        setListening(false);
        if (finalTranscript.trim()) {
          sendMessage(finalTranscript.trim());
        }
      };
      rec.start();
    } catch {
      setListening(false);
      setVoiceNote("Thiết bị chưa hỗ trợ thu âm trực tiếp trên WebView này.");
    }
  }

  function handleCopy(id, text) {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? "" : curr)), 1400);
  }

  async function sendMessage(textOverride) {
    const text = (textOverride ?? input).trim();
    if (!text || busy) return;
    setInput("");
    setShowSuggestions(false);
    setVoiceNote("");

    const userMsgId = Date.now() + "-u";
    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.role === "user" ? m.text : m.en,
    }));

    setMessages((prev) => [...prev, { id: userMsgId, role: "user", text, userEn: null }]);
    setBusy(true);
    try {
      const res = await apiRequest("/api/v1/ai/chat", {
        method: "POST",
        body: { topic, message: text, history: historyPayload },
      });
      const replyEn = res.replyEn || "Great job! Tell me more.";
      const aiMsgId = Date.now() + "-a";

      setMessages((prev) => [
        ...prev.map((m) => (m.id === userMsgId && res.userEn ? { ...m, userEn: res.userEn } : m)),
        {
          id: aiMsgId,
          role: "ai",
          en: replyEn,
          vi: res.replyVi || "",
          tip: res.tip || null,
        },
      ]);

      if (Array.isArray(res.suggestions) && res.suggestions.length > 0) {
        setSuggestions(res.suggestions);
      }
      if (autoSpeak) {
        speakEnglish(replyEn);
      }
    } catch {
      const fallbackEn = "That sounds great! Could you tell me a little more about it?";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "ai",
          en: fallbackEn,
          vi: "Nghe thật tuyệt! Bạn có thể kể thêm một chút về điều đó không?",
          tip: null,
        },
      ]);
      if (autoSpeak) speakEnglish(fallbackEn);
    } finally {
      setBusy(false);
    }
  }

  function resetChat() {
    setMessages([]);
    setSuggestions(QUICK_SUGGESTIONS);
    setShowSuggestions(false);
    setVoiceNote("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100dvh - 160px)" }}>
      {/* Thanh chủ đề + Tùy chọn Voice gọn gàng */}
      <div className="gs-tab-strip" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", gap: 18, overflowX: "auto" }}>
          {CHAT_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`gs-tab-item ${topic === t.id ? "active" : ""}`}
              onClick={() => setTopic(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <button
            type="button"
            style={{ fontSize: 12, fontWeight: 700, color: autoSpeak ? "#FF3B30" : "#64748B" }}
            onClick={() => setAutoSpeak((v) => !v)}
            title="Tự động đọc phản hồi tiếng Anh"
          >
            {autoSpeak ? "Tự đọc: Bật" : "Tự đọc: Tắt"}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              style={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}
              onClick={resetChat}
            >
              Mới
            </button>
          )}
        </div>
      </div>

      {voiceNote && (
        <div className="gs-alert-error" style={{ fontSize: 12.5 }}>
          <span>{voiceNote}</span>
          <button type="button" onClick={() => setVoiceNote("")} style={{ fontWeight: 800 }}>Đóng</button>
        </div>
      )}

      {/* Nội dung hội thoại */}
      <div className="gs-px" style={{ flex: 1, paddingBottom: 140 }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "26px 10px 16px" }}>
            <img
              src={redaiLogo}
              alt="RedAI Tutor"
              style={{ width: 56, height: 56, borderRadius: 16, marginBottom: 12, objectFit: "cover", boxShadow: "0 8px 20px -6px rgba(255,59,48,0.35)" }}
            />
            <h2 style={{ margin: "0 0 6px", fontSize: 19, fontWeight: 800, letterSpacing: -0.3 }}>
              RedAI English Tutor
            </h2>
            <p style={{ margin: "0 0 20px", fontSize: 13.5, color: "#64748B", lineHeight: 1.5 }}>
              Nhấn Micro để nói hoặc nhập tiếng Anh / tiếng Việt — AI sẽ dịch, sửa ngữ pháp và đọc phát âm chuẩn cho bạn.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 290, margin: "0 auto" }}>
              {QUICK_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="gs-option-btn"
                  style={{ marginBottom: 0, justifyContent: "space-between" }}
                  onClick={() => sendMessage(s)}
                >
                  <span>{s}</span>
                  <span style={{ color: "#FF3B30", fontWeight: 800 }}>→</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <div className="gs-chat-bubble-user">{m.text}</div>
                  {translatedIds[m.id] && m.userEn && (
                    <div style={{ maxWidth: "82%", fontSize: 12.5, color: "#334155", background: "#FFFFFF", border: "1px solid rgba(15,23,42,0.08)", padding: "6px 10px", borderRadius: 10 }}>
                      <strong style={{ color: "#FF3B30" }}>EN:</strong> {m.userEn}
                    </div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, paddingRight: 4, color: "#64748B" }}>
                    <button type="button" onClick={() => speakEnglish(m.userEn || m.text)} aria-label="Nghe câu của bạn" style={{ display: "inline-flex", alignItems: "center" }}>
                      <IconVolume />
                    </button>
                    {m.userEn && (
                      <button
                        type="button"
                        onClick={() => setTranslatedIds((p) => ({ ...p, [m.id]: !p[m.id] }))}
                        aria-label="Xem tiếng Anh"
                        style={{ display: "inline-flex", alignItems: "center", color: translatedIds[m.id] ? "#FF3B30" : "#64748B" }}
                      >
                        <IconTranslate />
                      </button>
                    )}
                    <button type="button" onClick={() => handleCopy(m.id, m.userEn || m.text)} aria-label="Sao chép" style={{ display: "inline-flex", alignItems: "center", fontSize: 11, fontWeight: 700 }}>
                      {copiedId === m.id ? "Đã chép" : <IconCopy />}
                    </button>
                  </div>
                </div>
              ) : (
                <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  <div className="gs-chat-bubble-ai">
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", lineHeight: 1.5 }}>{m.en}</div>
                    {translatedIds[m.id] && m.vi && (
                      <p style={{ margin: "6px 0 0", paddingTop: 6, borderTop: "1px solid #ECEEF2", fontSize: 13, color: "#475569", lineHeight: 1.45 }}>
                        {m.vi}
                      </p>
                    )}
                    {m.tip && (
                      <p style={{ margin: "8px 0 0", paddingTop: 6, borderTop: "1px solid #ECEEF2", fontSize: 12.5, color: "#DC2626", fontWeight: 600 }}>
                        {m.tip}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, paddingLeft: 6, color: "#64748B" }}>
                    <button type="button" onClick={() => speakEnglish(m.en)} aria-label="Nghe phát âm" style={{ display: "inline-flex", alignItems: "center", color: "#FF3B30" }}>
                      <IconVolume />
                    </button>
                    {m.vi && (
                      <button
                        type="button"
                        onClick={() => setTranslatedIds((p) => ({ ...p, [m.id]: !p[m.id] }))}
                        aria-label="Dịch tiếng Việt"
                        style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: translatedIds[m.id] ? "#FF3B30" : "#64748B" }}
                      >
                        <IconTranslate /> {translatedIds[m.id] ? "Ẩn dịch" : "Dịch"}
                      </button>
                    )}
                    <button type="button" onClick={() => handleCopy(m.id, m.en)} aria-label="Sao chép" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11.5, fontWeight: 700 }}>
                      {copiedId === m.id ? "Đã chép" : <IconCopy />}
                    </button>
                  </div>
                </div>
              )
            )}
            {busy && <div style={{ fontSize: 13, color: "#64748B" }}>RedAI đang trả lời…</div>}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Khu vực Gợi ý nổi ngay trên thanh nhập */}
      <div
        style={{
          position: "fixed",
          left: "50%",
          transform: "translateX(-50%)",
          bottom: "calc(var(--nav-h) + 64px)",
          width: "100%",
          maxWidth: 480,
          padding: "0 14px",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          {showSuggestions && (
            <div className="gs-card" style={{ padding: 10, marginBottom: 8 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", marginBottom: 6 }}>GỢI Ý CÂU TRẢ LỜI TIẾNG ANH</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="gs-option-btn"
                    style={{ marginBottom: 0, padding: "9px 12px", fontSize: 13.5 }}
                    onClick={() => sendMessage(s)}
                  >
                    <span>{s}</span>
                    <span style={{ color: "#FF3B30", fontWeight: 800 }}>→</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 12px",
                borderRadius: 999,
                background: "#FFFFFF",
                border: "1px solid rgba(15,23,42,0.1)",
                boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                fontSize: 12.5,
                fontWeight: 700,
                color: showSuggestions ? "#FF3B30" : "#0F172A",
              }}
            >
              <IconBulb /> Gợi ý
            </button>
            <button
              type="button"
              onClick={() => setVoiceLang((l) => (l === "en-US" ? "vi-VN" : "en-US"))}
              style={{
                padding: "7px 10px",
                borderRadius: 999,
                background: "#FFFFFF",
                border: "1px solid rgba(15,23,42,0.1)",
                boxShadow: "0 4px 12px rgba(15,23,42,0.06)",
                fontSize: 12,
                fontWeight: 700,
                color: "#475569",
              }}
            >
              Mic: {voiceLang === "en-US" ? "EN" : "VI"}
            </button>
          </div>
        </div>
      </div>

      {/* Thanh nhập cố định kèm nút Micro Voice & Gửi */}
      <form
        className="gs-chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <button
          type="button"
          onClick={startOrStopVoice}
          aria-label={listening ? "Dừng thu âm" : "Nói bằng giọng nói"}
          style={{
            width: 40,
            height: 40,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: listening ? "#FF3B30" : "#475569",
            flexShrink: 0,
          }}
        >
          <IconMic active={listening} />
        </button>

        <div className="gs-input-wrap" style={{ flex: 1, height: 42, borderRadius: 999 }}>
          <input
            type="text"
            placeholder={listening ? "Đang nghe giọng nói của bạn..." : "Nhập hoặc nhấn Micro để nói..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Gửi tin nhắn"
          style={{
            width: 42,
            height: 42,
            borderRadius: 999,
            background: "#FF3B30",
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            opacity: busy || !input.trim() ? 0.45 : 1,
          }}
        >
          <IconSend />
        </button>
      </form>
    </div>
  );
}
