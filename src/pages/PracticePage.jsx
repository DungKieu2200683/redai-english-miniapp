import React from "react";
import Flashcards from "../components/Flashcards";
import { VOCAB_PACKS } from "../data/catalogData";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "../components/Icons";

export default function PracticePage({ token, onPromptLogin, onGoExplore }) {
  const quickWords = VOCAB_PACKS[0].words.slice(0, 4);

  return (
    <div>
      <div className="gs-section-head">
        <h2 className="gs-section-title">Ôn tập từ vựng SRS</h2>
      </div>
      <div className="gs-px" style={{ marginBottom: 18 }}>
        {token ? (
          <Flashcards token={token} />
        ) : (
          <div className="gs-card">
            <p style={{ margin: "0 0 12px", fontSize: 14, color: "#475467", lineHeight: 1.45 }}>
              Hệ thống tự nhắc lại từ vựng đến hạn theo phương pháp lặp lại ngắt quãng.
            </p>
            <button
              type="button"
              className="gs-btn-primary"
              onClick={() => onPromptLogin("Đăng nhập để bắt đầu ôn thẻ từ vựng SRS của riêng bạn.")}
            >
              Bắt đầu ôn tập SRS
            </button>
          </div>
        )}
      </div>

      <div className="gs-section-head">
        <h2 className="gs-section-title">Luyện nghe & phát âm nhanh</h2>
      </div>
      <div className="gs-list-group">
        {quickWords.map((w) => (
          <div key={w.word} className="gs-list-row">
            <div className="gs-row-body">
              <div className="gs-row-title">
                {w.word} <span style={{ color: "#FF3B30", fontWeight: 600, fontSize: 13 }}>{w.phonetic}</span>
              </div>
              <p className="gs-row-desc">{w.meaning}</p>
            </div>
            <button
              type="button"
              className="gs-speak-btn"
              onClick={() => speakEnglish(w.word)}
              aria-label={`Nghe ${w.word}`}
            >
              <IconVolume />
            </button>
          </div>
        ))}
      </div>

      <div className="gs-px" style={{ marginTop: 14 }}>
        <button type="button" className="gs-btn-soft" onClick={onGoExplore}>
          Mở danh sách Lộ trình bài học →
        </button>
      </div>
    </div>
  );
}
