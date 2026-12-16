import React from "react";
import Flashcards from "../components/Flashcards";
import { VOCAB_PACKS } from "../data/catalogData";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";

export default function PracticePage({ token, onNeedLogin, onGoExplore }) {
  const quickWords = VOCAB_PACKS[0].words.slice(0, 3);

  return (
    <div className="gs-px">
      <div className="gs-hero-card">
        <span className="gs-hero-chip">LUYỆN TẬP MỖI NGÀY</span>
        <h2>Duy trì nhịp học 10 phút/ngày</h2>
        <p>Ôn thẻ Flashcard SRS thông minh và luyện phát âm chuẩn giọng bản xứ.</p>
      </div>

      {token ? (
        <Flashcards token={token} />
      ) : (
        <div className="gs-card">
          <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>Ôn thẻ từ vựng SRS</h3>
          <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#646A82" }}>
            Đăng nhập để đồng bộ lịch ôn tập từ vựng cá nhân hóa theo thuật toán SRS.
          </p>
          <button type="button" className="gs-btn-primary" onClick={onNeedLogin}>
            Đăng nhập để ôn tập SRS
          </button>
        </div>
      )}

      <div className="gs-card">
        <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>Luyện nghe & phát âm nhanh</h3>
        {quickWords.map((w) => (
          <div
            key={w.word}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 0",
              borderBottom: "1px solid #ECEEF5",
            }}
          >
            <div>
              <strong style={{ fontSize: 15 }}>{w.word}</strong>{" "}
              <span style={{ fontSize: 12.5, color: "#6C5CE7" }}>{w.phonetic}</span>
              <div style={{ fontSize: 13, color: "#646A82" }}>{w.meaning}</div>
            </div>
            <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(w.word)} aria-label={`Nghe ${w.word}`}>
              <IconVolume />
            </button>
          </div>
        ))}
        <button type="button" className="gs-btn-soft" style={{ marginTop: 12 }} onClick={onGoExplore}>
          Mở lộ trình bài tập đầy đủ →
        </button>
      </div>
    </div>
  );
}
