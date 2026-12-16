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

export default function ListeningPage({ onAddXp }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [showEn, setShowEn] = useState({});
  const [showVi, setShowVi] = useState({});
  const [playedIds, setPlayedIds] = useState({});

  const filtered = LISTENING_LESSONS.filter((item) => {
    const matchLevel = level === "all" || item.level === level;
    const q = query.trim().toLowerCase();
    const matchText = !q || item.en.toLowerCase().includes(q) || item.vi.toLowerCase().includes(q);
    return matchLevel && matchText;
  });

  function handlePlay(item, slow = false) {
    speakEnglish(item.en, slow);
    if (!playedIds[item.id]) {
      setPlayedIds((p) => ({ ...p, [item.id]: true }));
      onAddXp?.({ xp: 10, words: 1 });
    }
  }

  return (
    <div>
      {/* Ô tìm kiếm gọn phẳng */}
      <div className="gs-px" style={{ marginBottom: 10 }}>
        <div className="gs-input-wrap" style={{ height: 42 }}>
          <input
            type="text"
            placeholder="Tìm bài nghe tiếng Anh..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Bộ lọc cấp độ */}
      <div className="gs-hscroll" style={{ paddingBottom: 10, borderBottom: "1px solid #EFEFF4" }}>
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`gs-chip ${level === l.id ? "brand" : ""}`}
            onClick={() => setLevel(l.id)}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Danh sách bài nghe phẳng 1 lớp */}
      <div className="gs-list-group">
        {filtered.length === 0 && (
          <div style={{ padding: 20, textAlign: "center", fontSize: 14, color: "#667085" }}>
            Không tìm thấy bài nghe phù hợp.
          </div>
        )}
        {filtered.map((item) => {
          const isEnVisible = Boolean(showEn[item.id]);
          const isViVisible = Boolean(showVi[item.id]);
          return (
            <div key={item.id} className="gs-list-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#FF3B30" }}>{item.levelLabel}</span>
                  <span style={{ fontSize: 12, color: "#667085" }}>· {item.duration}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    className="gs-chip"
                    onClick={() => handlePlay(item, true)}
                  >
                    Nghe chậm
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

              {isEnVisible ? (
                <div style={{ fontSize: 15, fontWeight: 700, color: "#101828", lineHeight: 1.45 }}>
                  {item.en}
                </div>
              ) : (
                <div style={{ fontSize: 13.5, color: "#667085", fontStyle: "italic" }}>
                  Bấm nút loa để nghe trước, sau đó chọn “Hiện nội dung” để kiểm tra.
                </div>
              )}

              {isViVisible && (
                <div style={{ fontSize: 13.5, color: "#475467", lineHeight: 1.4 }}>{item.vi}</div>
              )}

              <div style={{ display: "flex", gap: 16, paddingTop: 4 }}>
                <button
                  type="button"
                  style={{ fontSize: 13, fontWeight: 700, color: isEnVisible ? "#FF3B30" : "#475467" }}
                  onClick={() => setShowEn((p) => ({ ...p, [item.id]: !p[item.id] }))}
                >
                  {isEnVisible ? "Ẩn nội dung" : "Hiện nội dung"}
                </button>
                <button
                  type="button"
                  style={{ fontSize: 13, fontWeight: 700, color: isViVisible ? "#FF3B30" : "#475467" }}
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
