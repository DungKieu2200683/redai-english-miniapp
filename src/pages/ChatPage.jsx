import React, { useState } from "react";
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

export default function ChatPage() {
  const [topic, setTopic] = useState("free");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendMessage(textOverride) {
    const text = (textOverride ?? input).trim();
    if (!text || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now() + "-u", role: "user", text }]);
    setBusy(true);
    try {
      const res = await apiRequest("/api/v1/ai/chat", {
        method: "POST",
        body: { topic, message: text },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "ai",
          en: res.replyEn || "Great job! Tell me more.",
          vi: res.replyVi || "",
          tip: res.tip || null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + "-a",
          role: "ai",
          en: "That sounds great! Could you tell me a little more about it?",
          vi: "Nghe thật tuyệt! Bạn có thể kể thêm một chút không?",
          tip: null,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100dvh - 160px)" }}>
      {/* Thanh chủ đề dạng underline tab sạch tinh */}
      <div className="gs-tab-strip">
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

      {/* Nội dung hội thoại */}
      <div className="gs-px" style={{ flex: 1, paddingBottom: 96 }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 10px 16px" }}>
            <img
              src={redaiLogo}
              alt="RedAI Tutor"
              style={{ width: 54, height: 54, borderRadius: 16, marginBottom: 12, objectFit: "cover" }}
            />
            <h2 style={{ margin: "0 0 6px", fontSize: 19, fontWeight: 800, letterSpacing: -0.3 }}>
              RedAI English Tutor
            </h2>
            <p style={{ margin: "0 0 22px", fontSize: 13.5, color: "#64748B", lineHeight: 1.5 }}>
              Trò chuyện bằng tiếng Anh theo chủ đề, nhận bản dịch tức thì và gợi ý sửa lỗi ngữ pháp.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 280, margin: "0 auto" }}>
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
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map((m) =>
              m.role === "user" ? (
                <div
                  key={m.id}
                  style={{
                    alignSelf: "flex-end",
                    maxWidth: "82%",
                    background: "#FF3B30",
                    color: "#FFFFFF",
                    padding: "11px 14px",
                    borderRadius: "18px 18px 4px 18px",
                    fontSize: 14.5,
                    lineHeight: 1.45,
                  }}
                >
                  {m.text}
                </div>
              ) : (
                <div
                  key={m.id}
                  style={{
                    alignSelf: "flex-start",
                    maxWidth: "88%",
                    background: "#FFFFFF",
                    border: "1px solid #ECEEF2",
                    color: "#0F172A",
                    padding: "12px 14px",
                    borderRadius: "18px 18px 18px 4px",
                  }}
                >
                  <div className="gs-word-head">
                    <strong style={{ fontSize: 14.5, lineHeight: 1.45 }}>{m.en}</strong>
                    <button
                      type="button"
                      className="gs-speak-btn"
                      onClick={() => speakEnglish(m.en)}
                      aria-label="Nghe phản hồi"
                    >
                      <IconVolume />
                    </button>
                  </div>
                  {m.vi && (
                    <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748B", lineHeight: 1.4 }}>
                      {m.vi}
                    </p>
                  )}
                  {m.tip && (
                    <p style={{ margin: "8px 0 0", paddingTop: 8, borderTop: "1px solid #ECEEF2", fontSize: 12.5, color: "#D92D20", fontWeight: 600 }}>
                      {m.tip}
                    </p>
                  )}
                </div>
              )
            )}
            {busy && <div style={{ fontSize: 13, color: "#94A3B8" }}>RedAI đang trả lời…</div>}
          </div>
        )}
      </div>

      {/* Thanh nhập cố định */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: "calc(58px + env(safe-area-inset-bottom, 0px))",
          background: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(12px)",
          borderTop: "1px solid #ECEEF2",
          padding: "8px 14px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          zIndex: 50,
        }}
      >
        <div className="gs-input-wrap" style={{ flex: 1, height: 42, borderRadius: 999 }}>
          <input
            type="text"
            placeholder="Nhập tin nhắn tiếng Anh..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !input.trim()}
          style={{
            height: 42,
            padding: "0 18px",
            borderRadius: 999,
            background: "#FF3B30",
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: 14,
            opacity: busy || !input.trim() ? 0.45 : 1,
          }}
        >
          Gửi
        </button>
      </form>
    </div>
  );
}
