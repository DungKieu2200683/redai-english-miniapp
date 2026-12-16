import React, { useState } from "react";
import { GRAMMAR_CARDS, KNOWLEDGE_ARTICLES, MOCK_TESTS, VOCAB_PACKS } from "../data/catalogData";
import { speakEnglish } from "../services/speechService";
import { IconArticleIllust, IconChevronRight, IconVolume } from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";

export default function HomePage({ onGoExplore, onGoPractice, onSubHeaderChange }) {
  const [view, setView] = useState(null);
  const [selectedTest, setSelectedTest] = useState(MOCK_TESTS[0]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  function openSub(nextView) {
    setView(nextView);
    setQuizAnswers({});
    setQuizSubmitted(false);
    onSubHeaderChange?.(nextView ? nextView.title : null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeSub() {
    setView(null);
    onSubHeaderChange?.(null);
  }

  if (view?.type === "vocab" && view.item) {
    const pack = view.item;
    return (
      <div>
        <SubpageHeader title={`Từ vựng · ${pack.label}`} onBack={closeSub} />
        <div className="gs-px">
          <p style={{ margin: "0 0 8px", fontSize: 13.5, color: "#667085" }}>{pack.subtitle}</p>
          {pack.words.map((w) => (
            <div className="gs-word-card" key={w.word}>
              <div className="gs-word-head">
                <div>
                  <strong style={{ fontSize: 16.5 }}>{w.word}</strong>{" "}
                  <span style={{ fontSize: 13.5, color: "#FF3B30" }}>{w.phonetic}</span>
                </div>
                <button
                  type="button"
                  className="gs-speak-btn"
                  onClick={() => speakEnglish(w.word)}
                  aria-label={`Phát âm ${w.word}`}
                >
                  <IconVolume />
                </button>
              </div>
              <p style={{ margin: "5px 0 3px", fontSize: 14, fontWeight: 700 }}>{w.meaning}</p>
              <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#344054" }}>{w.exampleEn}</p>
              <p style={{ margin: 0, fontSize: 12.5, color: "#667085" }}>{w.exampleVi}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view?.type === "grammar" && view.item) {
    const g = view.item;
    return (
      <div>
        <SubpageHeader title={g.title} onBack={closeSub} />
        <div className="gs-px">
          <span className="gs-chip brand">{g.tag}</span>
          <p style={{ margin: "10px 0 12px", fontSize: 14, color: "#344054", lineHeight: 1.5 }}>{g.concept}</p>
          <div className="gs-card">
            <div style={{ fontSize: 12, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>CÔNG THỨC</div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>{g.formula}</div>
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: "#FF3B30", margin: "14px 0 4px" }}>VÍ DỤ ÁP DỤNG</div>
          {g.examples.map((ex, idx) => (
            <div className="gs-word-card" key={idx}>
              <div className="gs-word-head">
                <strong style={{ fontSize: 14.5 }}>{ex.en}</strong>
                <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(ex.en)} aria-label="Nghe ví dụ">
                  <IconVolume />
                </button>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#667085" }}>{ex.vi}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view?.type === "tests") {
    const score = selectedTest.questions.filter((q) => quizAnswers[q.id] === q.answer).length;
    return (
      <div>
        <SubpageHeader title="Kho đề thi thử" onBack={closeSub} />
        <div className="gs-px">
          <div className="gs-pill-row" style={{ marginTop: 0, marginBottom: 14 }}>
            {MOCK_TESTS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`gs-chip ${selectedTest.id === t.id ? "brand" : ""}`}
                onClick={() => {
                  setSelectedTest(t);
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
              >
                {t.badge}
              </button>
            ))}
          </div>

          {selectedTest.questions.map((q, idx) => (
            <div className="gs-card" key={q.id}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>CÂU {idx + 1}</div>
              <p style={{ margin: "0 0 10px", fontSize: 14.5, fontWeight: 700, lineHeight: 1.45 }}>{q.prompt}</p>
              {q.options.map((opt) => {
                const picked = quizAnswers[q.id] === opt;
                let cls = "gs-option-btn";
                if (quizSubmitted) {
                  if (opt === q.answer) cls += " correct";
                  else if (picked) cls += " wrong";
                } else if (picked) {
                  cls += " selected";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    onClick={() => !quizSubmitted && setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
              {quizSubmitted && (
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#475467" }}>
                  <strong>Giải thích:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}

          {!quizSubmitted ? (
            <button type="button" className="gs-btn-primary" onClick={() => setQuizSubmitted(true)}>
              Nộp bài & Chấm điểm
            </button>
          ) : (
            <div className="gs-card" style={{ textAlign: "center" }}>
              <strong style={{ fontSize: 17, color: "#FF3B30" }}>
                Kết quả: {score} / {selectedTest.questions.length} câu đúng
              </strong>
              <button
                type="button"
                className="gs-btn-soft"
                style={{ marginTop: 10 }}
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
              >
                Làm lại đề này
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view?.type === "article" && view.item) {
    const art = view.item;
    return (
      <div>
        <SubpageHeader title="Kiến thức tiếng Anh" onBack={closeSub} />
        <div className="gs-px">
          <span className="gs-chip brand">{art.readTime}</span>
          <h2 style={{ margin: "10px 0 12px", fontSize: 18, lineHeight: 1.35 }}>{art.title}</h2>
          {art.paragraphs.map((p, i) => (
            <p key={i} style={{ margin: "0 0 12px", fontSize: 14.5, lineHeight: 1.6, color: "#344054" }}>
              {p}
            </p>
          ))}
          <button type="button" className="gs-btn-primary" style={{ marginTop: 8 }} onClick={onGoExplore}>
            Xem lộ trình học chi tiết →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* 1. Banner AI Luyện Tập & Đề Thi — 1 điểm nhấn Đỏ RedAI duy nhất */}
      <button
        type="button"
        className="gs-banner"
        onClick={onGoPractice}
      >
        <div>
          <h3 className="gs-banner-title">Luyện viết & nghe có AI chấm điểm</h3>
          <p className="gs-banner-desc">Sửa lỗi ngữ pháp, chấm chính tả & gợi ý câu bản xứ</p>
        </div>
        <span className="gs-banner-cta">Luyện ngay →</span>
      </button>

      {/* 2. Từ vựng Tiếng Anh — Danh sách phẳng tràn viền (0 hộp lồng hộp) */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Từ vựng Tiếng Anh</h2>
          <button
            type="button"
            className="gs-see-all"
            onClick={() => openSub({ type: "tests", title: "Kho đề thi thử" })}
          >
            Thi thử <IconChevronRight />
          </button>
        </div>
        <div className="gs-list-group">
          {VOCAB_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              className="gs-list-row"
              onClick={() => openSub({ type: "vocab", title: pack.label, item: pack })}
            >
              <div className="gs-row-icon">{pack.badge}</div>
              <div className="gs-row-body">
                <h3 className="gs-row-title">{pack.label}</h3>
                <p className="gs-row-desc">{pack.subtitle}</p>
              </div>
              <IconChevronRight />
            </button>
          ))}
        </div>
      </section>

      <div className="gs-section-divider" />

      {/* 3. Ngữ pháp cốt lõi — Danh sách phẳng */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Ngữ pháp cốt lõi</h2>
        </div>
        <div className="gs-list-group">
          {GRAMMAR_CARDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="gs-list-row"
              onClick={() => openSub({ type: "grammar", title: item.title, item })}
            >
              <div className="gs-row-body">
                <h3 className="gs-row-title">{item.title}</h3>
                <p className="gs-row-desc">{item.formula}</p>
              </div>
              <span className="gs-chip brand">{item.tag}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="gs-section-divider" />

      {/* 4. Kiến thức tiếng Anh — Danh sách phẳng */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Kiến thức tiếng Anh</h2>
          <button type="button" className="gs-see-all" onClick={onGoExplore}>
            Lộ trình <IconChevronRight />
          </button>
        </div>
        <div className="gs-list-group">
          {KNOWLEDGE_ARTICLES.map((art) => (
            <button
              key={art.id}
              type="button"
              className="gs-list-row"
              onClick={() => openSub({ type: "article", title: art.title, item: art })}
            >
              <div className="gs-row-icon">
                <IconArticleIllust />
              </div>
              <div className="gs-row-body">
                <h3 className="gs-row-title">{art.title}</h3>
                <p className="gs-row-desc">{art.readTime}</p>
              </div>
              <IconChevronRight />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
