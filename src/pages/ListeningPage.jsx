import React, { useState } from "react";
import { LISTENING_LESSONS } from "../data/topicsData";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";

const LEVELS = [
  { id: "all", label: "Tất cả" },
  { id: "easy", label: "Dễ" },
  { id: "medium", label: "Trung bình" },
  { id: "hard", label: "Khó" },
];

const WAVE_BARS = [8, 16, 12, 22, 14, 20, 9, 18, 24, 14, 10, 19, 15, 21, 11, 16, 8, 13];

export default function ListeningPage({ onAddXp }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [showEn, setShowEn] = useState({});
  const [showVi, setShowVi] = useState({});
  const [playingId, setPlayingId] = useState("");
  const [playedIds, setPlayedIds] = useState({});

  const filtered = LISTENING_LESSONS.filter((item) => {
    const matchLevel = level === "all" || item.level === level;
    const q = query.trim().toLowerCase();
    const matchText = !q || item.en.toLowerCase().includes(q) || item.vi.toLowerCase().includes(q);
    return matchLevel && matchText;
  });

  function handlePlay(item, slow = false) {
    setPlayingId(item.id);
    speakEnglish(item.en, slow);
    setTimeout(() => setPlayingId((curr) => (curr === item.id ? "" : curr)), 2400);
    if (!playedIds[item.id]) {
      setPlayedIds((p) => ({ ...p, [item.id]: true }));
      onAddXp?.({ xp: 10, words: 1 });
    }
  }

  return (
    <div>
      <div className="gs-px" style={{ marginBottom: 10 }}>
        <div className="gs-input-wrap" style={{ height: 42, borderRadius: 999 }}>
          <input
            type="text"
            placeholder="Tìm bài nghe tiếng Anh..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Underline tabs gọn mắt */}
      <div className="gs-tab-strip">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`gs-tab-item ${level === l.id ? "active" : ""}`}
            onClick={() => setLevel(l.id)}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="gs-px">
        {filtered.length === 0 && (
          <div className="gs-card" style={{ textAlign: "center", color: "#64748B", fontSize: 14 }}>
            Không tìm thấy bài nghe phù hợp.
          </div>
        )}
        {filtered.map((item) => {
          const isEnVisible = Boolean(showEn[item.id]);
          const isViVisible = Boolean(showVi[item.id]);
          const isPlaying = playingId === item.id;
          return (
            <div key={item.id} className="gs-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#FF3B30" }}>
                  {item.levelLabel} · <span style={{ color: "#94A3B8" }}>{item.duration}</span>
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    type="button"
                    style={{ fontSize: 12.5, fontWeight: 700, color: "#475569" }}
                    onClick={() => handlePlay(item, true)}
                  >
                    0.7x Chậm
                  </button>
                  <button
                    type="button"
                    className="gs-speak-btn"
                    onClick={() => handlePlay(item, false)}
                    aria-label="Phát bài nghe"
                  >
                    <IconVolume />
                  </button>
                </div>
              </div>

              {/* Thanh sóng âm trực quan */}
              <div className={`gs-wave ${isPlaying ? "playing" : ""}`} style={{ marginBottom: 12 }}>
                {WAVE_BARS.map((h, i) => (
                  <span key={i} style={{ height: h }} />
                ))}
              </div>

              {isEnVisible ? (
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", lineHeight: 1.45, marginBottom: 4 }}>
                  {item.en}
                </div>
              ) : (
                <div style={{ fontSize: 13.5, color: "#94A3B8", marginBottom: 4 }}>
                  Nghe trước rồi bấm “Hiện nội dung” để kiểm tra.
                </div>
              )}

              {isViVisible && (
                <div style={{ fontSize: 13.5, color: "#475569", lineHeight: 1.45, marginBottom: 4 }}>{item.vi}</div>
              )}

              <div style={{ display: "flex", gap: 18, marginTop: 10, paddingTop: 10, borderTop: "1px solid #ECEEF2" }}>
                <button
                  type="button"
                  style={{ fontSize: 13, fontWeight: 700, color: isEnVisible ? "#FF3B30" : "#475569" }}
                  onClick={() => setShowEn((p) => ({ ...p, [item.id]: !p[item.id] }))}
                >
                  {isEnVisible ? "Ẩn nội dung" : "Hiện nội dung"}
                </button>
                <button
                  type="button"
                  style={{ fontSize: 13, fontWeight: 700, color: isViVisible ? "#FF3B30" : "#475569" }}
                  onClick={() => setShowVi((p) => ({ ...p, [item.id]: !p[item.id] }))}
                >
                  {isViVisible ? "Ẩn bản dịch" : "Hiện bản dịch"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
