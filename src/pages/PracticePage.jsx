import React, { useState } from "react";
import Flashcards from "../components/Flashcards";
import {
  DICTATION_ITEMS,
  WRITING_PROMPTS,
  evaluateDictation,
  evaluateWritingWithAI,
} from "../services/aiGraderService";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";

export default function PracticePage({ token, onPromptLogin }) {
  const [mode, setMode] = useState("writing"); // 'writing' | 'dictation' | 'srs'

  // Writing AI state
  const [selectedPrompt, setSelectedPrompt] = useState(WRITING_PROMPTS[0]);
  const [writingText, setWritingText] = useState("");
  const [writingResult, setWritingResult] = useState(null);
  const [writingBusy, setWritingBusy] = useState(false);
  const [writingError, setWritingError] = useState("");

  // Dictation AI state
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState("");
  const [dictResult, setDictResult] = useState(null);

  const currentDict = DICTATION_ITEMS[dictIdx];

  async function handleGradeWriting() {
    if (!writingText.trim()) {
      setWritingError("Hãy nhập câu tiếng Anh của bạn để AI chấm điểm.");
      return;
    }
    setWritingBusy(true);
    setWritingError("");
    try {
      const res = await evaluateWritingWithAI({
        promptItem: selectedPrompt,
        text: writingText,
        token,
      });
      setWritingResult(res);
    } catch {
      setWritingError("Chưa thể chấm điểm lúc này. Vui lòng thử lại.");
    } finally {
      setWritingBusy(false);
    }
  }

  function handleCheckDictation() {
    if (!dictInput.trim()) return;
    setDictResult(evaluateDictation(currentDict.sentence, dictInput));
  }

  function speakRate(text, slow = false) {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = slow ? 0.68 : 0.94;
        window.speechSynthesis.speak(u);
      }
    } catch {}
  }

  return (
    <div>
      {/* 3 Chế độ luyện tập rõ ràng, chuyển tab tức thì */}
      <div className="gs-seg-bar" role="tablist" aria-label="Chế độ luyện tập">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "writing"}
          className={`gs-seg-btn ${mode === "writing" ? "active" : ""}`}
          onClick={() => setMode("writing")}
        >
          AI Chấm viết
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "dictation"}
          className={`gs-seg-btn ${mode === "dictation" ? "active" : ""}`}
          onClick={() => setMode("dictation")}
        >
          Nghe chép
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "srs"}
          className={`gs-seg-btn ${mode === "srs" ? "active" : ""}`}
          onClick={() => setMode("srs")}
        >
          Thẻ SRS
        </button>
      </div>

      {/* CHẾ ĐỘ 1: AI CHẤM ĐIỂM VIẾT & SỬA LỖI NGỮ PHÁP */}
      {mode === "writing" && (
        <div>
          <div className="gs-hscroll">
            {WRITING_PROMPTS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`gs-chip ${selectedPrompt.id === p.id ? "brand" : ""}`}
                onClick={() => {
                  setSelectedPrompt(p);
                  setWritingText("");
                  setWritingResult(null);
                  setWritingError("");
                }}
              >
                {p.topic}
              </button>
            ))}
          </div>

          <div className="gs-px" style={{ marginTop: 6 }}>
            <div className="gs-card">
              <strong style={{ display: "block", fontSize: 15, marginBottom: 4 }}>{selectedPrompt.title}</strong>
              <p style={{ margin: 0, fontSize: 13.5, color: "#475467", lineHeight: 1.45 }}>
                {selectedPrompt.instruction}
              </p>
            </div>

            {writingError && (
              <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>
                {writingError}
              </div>
            )}

            <label className="gs-field">
              <span className="gs-label">Bài viết tiếng Anh của bạn</span>
              <textarea
                className="gs-textarea"
                rows={4}
                placeholder="Ví dụ: I practice English every day..."
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
              />
            </label>

            <button
              type="button"
              className="gs-btn-primary"
              disabled={writingBusy}
              onClick={handleGradeWriting}
            >
              {writingBusy ? "AI đang chấm điểm…" : "AI Chấm điểm & Sửa lỗi"}
            </button>

            {writingResult && (
              <div className="gs-card" style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 15.5 }}>Kết quả AI đánh giá</strong>
                  <span className="gs-chip brand">{writingResult.score} / 10 điểm</span>
                </div>

                <div className="gs-score-grid">
                  <div className="gs-score-box">
                    <div className="gs-score-val">{writingResult.grammarScore}</div>
                    <div className="gs-score-lbl">Ngữ pháp</div>
                  </div>
                  <div className="gs-score-box">
                    <div className="gs-score-val">{writingResult.vocabScore}</div>
                    <div className="gs-score-lbl">Từ vựng</div>
                  </div>
                  <div className="gs-score-box">
                    <div className="gs-score-val">{writingResult.clarityScore}</div>
                    <div className="gs-score-lbl">Mạch lạc</div>
                  </div>
                </div>

                <div style={{ fontSize: 12.5, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>
                  NHẬN XÉT & GỢI Ý SỬA
                </div>
                {writingResult.issues.map((item, i) => (
                  <p key={i} style={{ margin: "0 0 6px", fontSize: 13.5, color: "#344054", lineHeight: 1.45 }}>
                    • {item}
                  </p>
                ))}

                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #EAECF0" }}>
                  <div className="gs-word-head">
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: "#027A48" }}>CÂU MẪU BẢN XỨ</span>
                    <button
                      type="button"
                      className="gs-speak-btn"
                      onClick={() => speakEnglish(writingResult.suggestedVersion)}
                      aria-label="Nghe câu mẫu"
                    >
                      <IconVolume />
                    </button>
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "#101828", lineHeight: 1.5 }}>
                    {writingResult.suggestedVersion}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHẾ ĐỘ 2: LUYỆN NGHE & CHÉP CHÍNH TẢ (AI SO KHỚP TỪNG TỪ) */}
      {mode === "dictation" && (
        <div className="gs-px">
          <div className="gs-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span className="gs-chip brand">
                Câu {dictIdx + 1}/{DICTATION_ITEMS.length} · {currentDict.level}
              </span>
              <button
                type="button"
                className="gs-chip"
                onClick={() => {
                  setDictIdx((i) => (i + 1) % DICTATION_ITEMS.length);
                  setDictInput("");
                  setDictResult(null);
                }}
              >
                Đổi câu →
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button type="button" className="gs-btn-soft" onClick={() => speakRate(currentDict.sentence, false)}>
                <IconVolume /> Nghe chuẩn
              </button>
              <button type="button" className="gs-btn-outline" onClick={() => speakRate(currentDict.sentence, true)}>
                <IconVolume /> Nghe chậm
              </button>
            </div>
          </div>

          <label className="gs-field">
            <span className="gs-label">Gõ lại câu bạn vừa nghe được</span>
            <textarea
              className="gs-textarea"
              rows={3}
              placeholder="Nhập câu tiếng Anh nghe được..."
              value={dictInput}
              onChange={(e) => setDictInput(e.target.value)}
            />
          </label>

          <button type="button" className="gs-btn-primary" onClick={handleCheckDictation}>
            AI Chấm chính tả
          </button>

          {dictResult && (
            <div className="gs-card" style={{ marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong>Độ chính xác: {dictResult.accuracy}%</strong>
                <span className="gs-chip brand">{dictResult.score} / 10 điểm</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                {dictResult.tokens.map((t, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "4px 8px",
                      borderRadius: 8,
                      fontSize: 13.5,
                      fontWeight: 700,
                      background: t.ok ? "#ECFDF3" : "#FEF3F2",
                      color: t.ok ? "#027A48" : "#B42318",
                    }}
                  >
                    {t.word}
                  </span>
                ))}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "#475467" }}>
                <strong>Nghĩa:</strong> {currentDict.meaning}
              </p>
            </div>
          )}
        </div>
      )}

      {/* CHẾ ĐỘ 3: ÔN THẺ TỪ VỰNG SRS TỪ BACKEND */}
      {mode === "srs" && (
        <div className="gs-px">
          {token ? (
            <Flashcards token={token} />
          ) : (
            <div className="gs-card">
              <strong style={{ display: "block", fontSize: 15, marginBottom: 6 }}>Ôn tập từ vựng theo lịch SRS</strong>
              <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#475467", lineHeight: 1.45 }}>
                Đăng nhập tài khoản để đồng bộ các từ vựng đến hạn ôn tập cá nhân hóa.
              </p>
              <button
                type="button"
                className="gs-btn-primary"
                onClick={() => onPromptLogin("Đăng nhập hệ thống để mở kho thẻ SRS của bạn.")}
              >
                Đăng nhập để mở thẻ SRS
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
