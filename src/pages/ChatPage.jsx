import React, { useState } from "react";
import { apiRequest } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";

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
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100dvh - 150px)" }}>
      {/* Chọn chủ đề hội thoại */}
      <div className="gs-hscroll" style={{ paddingBottom: 10, borderBottom: "1px solid #EFEFF4" }}>
        {CHAT_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`gs-chip ${topic === t.id ? "brand" : ""}`}
            onClick={() => setTopic(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Khung tin nhắn phẳng sạch */}
      <div className="gs-px" style={{ flex: 1, paddingTop: 14, paddingBottom: 92 }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 12px 20px" }}>
            <strong style={{ display: "block", fontSize: 16, marginBottom: 6 }}>RedAI English Tutor</strong>
            <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "#667085" }}>
              Nhắn bằng tiếng Anh để luyện phản xạ giao tiếp và nhận gợi ý sửa lỗi tức thì.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              {QUICK_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="gs-chip"
                  onClick={() => sendMessage(s)}
                >
                  {s}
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
                    padding: "10px 14px",
                    borderRadius: "16px 16px 4px 16px",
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
                    background: "#F5F6F8",
                    color: "#101828",
                    padding: "12px 14px",
                    borderRadius: "16px 16px 16px 4px",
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
                    <p style={{ margin: "4px 0 0", fontSize: 13, color: "#667085", lineHeight: 1.4 }}>
                      {m.vi}
                    </p>
                  )}
                  {m.tip && (
                    <p style={{ margin: "8px 0 0", paddingTop: 8, borderTop: "1px solid #EAECF0", fontSize: 12.5, color: "#D92D20", fontWeight: 600 }}>
                      {m.tip}
                    </p>
                  )}
                </div>
              )
            )}
            {busy && <div style={{ fontSize: 13, color: "#667085" }}>RedAI đang phản hồi…</div>}
          </div>
        )}
      </div>

      {/* Thanh nhập tin nhắn cố định phía trên Bottom Nav */}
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
          background: "#FFFFFF",
          borderTop: "1px solid #EFEFF4",
          padding: "8px 12px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          zIndex: 50,
        }}
      >
        <div className="gs-input-wrap" style={{ flex: 1, height: 42 }}>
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
            padding: "0 16px",
            borderRadius: 12,
            background: "#FF3B30",
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: 14,
            opacity: busy || !input.trim() ? 0.5 : 1,
          }}
        >
          Gửi
        </button>
      </form>
    </div>
  );
}
