import React, { useState } from "react";
import { GRAMMAR_CARDS, KNOWLEDGE_ARTICLES, MOCK_TESTS, VOCAB_PACKS } from "../data/catalogData";
import { speakEnglish } from "../services/speechService";
import {
  IconArticleIllust,
  IconChevronRight,
  IconExamDoc,
  IconGrammarDeco,
  IconVocabBlocks,
  IconVolume,
} from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";

export default function HomePage({ onGoExplore, onSubHeaderChange }) {
  const [view, setView] = useState(null); // { type: 'vocab'|'grammar'|'tests'|'article'|'all-vocab'|'all-grammar'|'all-articles', item? }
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
        <SubpageHeader title={pack.label} onBack={closeSub} />
        <div className="gs-px" style={{ paddingTop: 14 }}>
          <div className="gs-hero-card">
            <span className="gs-hero-chip">TỪ VỰNG TIẾNG ANH</span>
            <h2>{pack.label}</h2>
            <p>{pack.subtitle}</p>
          </div>
          {pack.words.map((w) => (
            <div className="gs-word-card" key={w.word}>
              <div className="gs-word-head">
                <div>
                  <strong style={{ fontSize: 17 }}>{w.word}</strong>{" "}
                  <span style={{ fontSize: 13.5, color: "#6C5CE7" }}>{w.phonetic}</span>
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
              <p style={{ margin: "6px 0 4px", fontSize: 14.5, fontWeight: 700 }}>{w.meaning}</p>
              <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#374151" }}>{w.exampleEn}</p>
              <p style={{ margin: 0, fontSize: 12.5, color: "#646A82" }}>{w.exampleVi}</p>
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
        <div className="gs-px" style={{ paddingTop: 14 }}>
          <div className="gs-hero-card">
            <span className="gs-hero-chip">{g.tag.toUpperCase()}</span>
            <h2>{g.title}</h2>
            <p>{g.concept}</p>
          </div>
          <div className="gs-card">
            <div style={{ fontSize: 12.5, fontWeight: 800, color: "#6C5CE7", marginBottom: 6 }}>CÔNG THỨC CHUẨN</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#181B2C", background: "#F5F6FB", padding: 12, borderRadius: 12 }}>
              {g.formula}
            </div>
          </div>
          <div className="gs-card">
            <div style={{ fontSize: 12.5, fontWeight: 800, color: "#6C5CE7", marginBottom: 10 }}>VÍ DỤ ÁP DỤNG</div>
            {g.examples.map((ex, idx) => (
              <div key={idx} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: idx < g.examples.length - 1 ? "1px solid #ECEEF5" : "none" }}>
                <div className="gs-word-head">
                  <strong style={{ fontSize: 14.5 }}>{ex.en}</strong>
                  <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(ex.en)} aria-label="Nghe ví dụ">
                    <IconVolume />
                  </button>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#646A82" }}>{ex.vi}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view?.type === "tests") {
    const score = selectedTest.questions.filter((q) => quizAnswers[q.id] === q.answer).length;
    return (
      <div>
        <SubpageHeader title="Kho đề thi thử" onBack={closeSub} />
        <div className="gs-px" style={{ paddingTop: 14 }}>
          <div className="gs-pill-row" style={{ marginTop: 0, marginBottom: 14 }}>
            {MOCK_TESTS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`gs-chip ${selectedTest.id === t.id ? "purple" : ""}`}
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
          <div className="gs-hero-card">
            <span className="gs-hero-chip">{selectedTest.badge}</span>
            <h2>{selectedTest.title}</h2>
            <p>Làm nhanh {selectedTest.questions.length} câu hỏi và xem giải thích chi tiết ngay lập tức.</p>
          </div>

          {selectedTest.questions.map((q, idx) => (
            <div className="gs-card" key={q.id}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#6C5CE7", marginBottom: 6 }}>CÂU {idx + 1}</div>
              <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, lineHeight: 1.45 }}>{q.prompt}</p>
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
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#4B5563", background: "#F5F6FB", padding: 10, borderRadius: 10 }}>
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
              <h3 style={{ margin: "0 0 6px", fontSize: 18, color: "#6C5CE7" }}>
                Kết quả: {score} / {selectedTest.questions.length} câu đúng
              </h3>
              <button
                type="button"
                className="gs-btn-soft"
                style={{ marginTop: 8 }}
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
        <div className="gs-px" style={{ paddingTop: 14 }}>
          <div className="gs-card">
            <span className="gs-chip purple">{art.readTime}</span>
            <h2 style={{ margin: "10px 0 12px", fontSize: 19, lineHeight: 1.35 }}>{art.title}</h2>
            {art.paragraphs.map((p, i) => (
              <p key={i} style={{ margin: "0 0 12px", fontSize: 14.5, lineHeight: 1.6, color: "#374151" }}>
                {p}
              </p>
            ))}
          </div>
          <button type="button" className="gs-btn-primary" onClick={onGoExplore}>
            Học ngay theo lộ trình bài bản →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* 1. Từ vựng Tiếng Anh */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Từ vựng Tiếng Anh</h2>
          <button type="button" className="gs-see-all" onClick={() => openSub({ type: "vocab", title: VOCAB_PACKS[0].label, item: VOCAB_PACKS[0] })}>
            Xem tất cả <IconChevronRight />
          </button>
        </div>
        <div className="gs-hscroll">
          {VOCAB_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              className={`gs-vocab-card ${pack.theme}`}
              onClick={() => openSub({ type: "vocab", title: pack.label, item: pack })}
            >
              <div className="gs-vocab-icon">
                <IconVocabBlocks badge={pack.badge} accent={pack.accent} />
              </div>
              <span className="gs-vocab-label">{pack.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Ngữ pháp tiếng Anh */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Ngữ pháp tiếng Anh</h2>
          <button type="button" className="gs-see-all" onClick={() => openSub({ type: "grammar", title: GRAMMAR_CARDS[0].title, item: GRAMMAR_CARDS[0] })}>
            Xem tất cả <IconChevronRight />
          </button>
        </div>
        <div className="gs-hscroll">
          {GRAMMAR_CARDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`gs-grammar-card ${item.theme}`}
              onClick={() => openSub({ type: "grammar", title: item.title, item })}
            >
              <h3 className="gs-grammar-title">{item.title}</h3>
              <span className="gs-grammar-tag">{item.tag}</span>
              <span className="gs-grammar-deco">
                <IconGrammarDeco />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Banner Kho đề thi thử (cam-vàng gradient) */}
      <button
        type="button"
        className="gs-banner"
        onClick={() => openSub({ type: "tests", title: "Kho đề thi thử" })}
      >
        <div className="gs-banner-icon">
          <IconExamDoc />
        </div>
        <div className="gs-banner-body">
          <h3 className="gs-banner-title">Kho đề thi thử</h3>
          <p className="gs-banner-desc">TOEIC, IELTS, đề phổ thông — miễn phí</p>
        </div>
        <span className="gs-banner-cta">Khám phá →</span>
      </button>

      {/* 4. Kiến thức tiếng Anh */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Kiến thức tiếng Anh</h2>
          <button type="button" className="gs-see-all" onClick={onGoExplore}>
            Xem tất cả <IconChevronRight />
          </button>
        </div>
        <div className="gs-article-list">
          {KNOWLEDGE_ARTICLES.map((art) => (
            <button
              key={art.id}
              type="button"
              className="gs-article-card"
              onClick={() => openSub({ type: "article", title: art.title, item: art })}
            >
              <div className="gs-article-thumb" style={{ background: art.bg }}>
                <IconArticleIllust accent={art.accent} />
              </div>
              <div className="gs-article-info">
                <h3 className="gs-article-title">{art.title}</h3>
                <p className="gs-article-desc">{art.summary}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
