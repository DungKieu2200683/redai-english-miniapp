import React, { useState } from "react";
import { GRAMMAR_CARDS, KNOWLEDGE_ARTICLES, MOCK_TESTS, VOCAB_PACKS } from "../data/catalogData";
import { VOCAB_TOPICS } from "../data/topicsData";
import { speakEnglish } from "../services/speechService";
import { IconChevronRight, IconVolume } from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";
import ExplorePage from "./ExplorePage";
import PracticePage from "./PracticePage";

function IconBookOpen() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export default function HomePage({ token, user, onPromptLogin, onNotice, onAddXp, onSubHeaderChange }) {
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

  // Subpage: Tất cả 14 chủ đề từ vựng (Lưới 2 cột thoáng đẹp)
  if (view?.type === "all-vocab") {
    const totalWords = VOCAB_TOPICS.reduce((sum, t) => sum + t.count, 0);
    return (
      <div>
        <SubpageHeader title="Tất cả từ vựng" onBack={closeSub} />
        <div className="gs-px" style={{ marginBottom: 16 }}>
          <div className="gs-stat-strip" style={{ marginTop: 0, gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="gs-stat-cell">
              <span className="gs-stat-val" style={{ color: "#FF3B30" }}>{totalWords.toLocaleString("vi-VN")}</span>
              <span className="gs-stat-lbl">Từ vựng</span>
            </div>
            <div className="gs-stat-cell">
              <span className="gs-stat-val">{VOCAB_TOPICS.length}</span>
              <span className="gs-stat-lbl">Chủ đề</span>
            </div>
            <div className="gs-stat-cell">
              <span className="gs-stat-val">MP3</span>
              <span className="gs-stat-lbl">Phát âm chuẩn</span>
            </div>
          </div>
        </div>
        <div className="gs-section-head">
          <h2 className="gs-section-title">Chọn chủ đề học</h2>
        </div>
        <div className="gs-grid-2">
          {VOCAB_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="gs-grammar-tile"
              onClick={() => openSub({ type: "vocab", title: t.name, item: { label: t.name, subtitle: `${t.count} từ vựng chủ đề ${t.name}`, words: t.words } })}
            >
              <span className="gs-grammar-name">{t.name}</span>
              <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600 }}>{t.count} từ ›</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Subpage: Chi tiết bộ từ vựng
  if (view?.type === "vocab" && view.item) {
    const pack = view.item;
    return (
      <div>
        <SubpageHeader title={`Từ vựng · ${pack.label}`} onBack={closeSub} />
        <div className="gs-px">
          <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "#475569" }}>{pack.subtitle}</p>
          {pack.words.map((w) => (
            <div className="gs-word-card" key={w.word}>
              <div className="gs-word-head">
                <div>
                  <strong style={{ fontSize: 17 }}>{w.word}</strong>{" "}
                  <span style={{ fontSize: 13.5, color: "#FF3B30" }}>{w.phonetic}</span>
                </div>
                <button
                  type="button"
                  className="gs-speak-btn"
                  onClick={() => {
                    speakEnglish(w.word);
                    onAddXp?.({ xp: 5, words: 1 });
                  }}
                  aria-label={`Phát âm ${w.word}`}
                >
                  <IconVolume />
                </button>
              </div>
              <p style={{ margin: "4px 0 3px", fontSize: 14.5, fontWeight: 700 }}>{w.meaning}</p>
              <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#334155" }}>{w.exampleEn}</p>
              <p style={{ margin: 0, fontSize: 12.5, color: "#64748B" }}>{w.exampleVi}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Subpage: Lộ trình học từ Backend
  if (view?.type === "paths") {
    return (
      <div>
        <SubpageHeader title="Lộ trình học tập" onBack={closeSub} />
        <ExplorePage
          token={token}
          onPromptLogin={onPromptLogin}
          onNotice={onNotice}
          onSubHeaderChange={(t) => onSubHeaderChange?.(t || "Lộ trình học tập")}
        />
      </div>
    );
  }

  // Subpage: AI Chấm viết, Nghe chép & Thẻ SRS
  if (view?.type === "practice") {
    return (
      <div>
        <SubpageHeader title="Luyện tập cùng AI" onBack={closeSub} />
        <PracticePage token={token} onPromptLogin={onPromptLogin} />
      </div>
    );
  }

  // Subpage: Ngữ pháp
  if (view?.type === "grammar" && view.item) {
    const g = view.item;
    return (
      <div>
        <SubpageHeader title={g.title} onBack={closeSub} />
        <div className="gs-px">
          <p style={{ margin: "0 0 14px", fontSize: 14.5, color: "#334155", lineHeight: 1.55 }}>{g.concept}</p>
          <div className="gs-card">
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "#FF3B30", marginBottom: 6, letterSpacing: 0.4 }}>CÔNG THỨC CHUẨN</div>
            <div style={{ fontSize: 14.5, fontWeight: 700, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
              {g.formula}
            </div>
          </div>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#94A3B8", margin: "18px 0 6px", letterSpacing: 0.4 }}>VÍ DỤ ÁP DỤNG</div>
          {g.examples.map((ex, idx) => (
            <div className="gs-word-card" key={idx}>
              <div className="gs-word-head">
                <strong style={{ fontSize: 15 }}>{ex.en}</strong>
                <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(ex.en)} aria-label="Nghe ví dụ">
                  <IconVolume />
                </button>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#64748B" }}>{ex.vi}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Subpage: Kho đề thi thử
  if (view?.type === "tests") {
    const score = selectedTest.questions.filter((q) => quizAnswers[q.id] === q.answer).length;
    return (
      <div>
        <SubpageHeader title="Kho đề thi thử" onBack={closeSub} />
        <div className="gs-tab-strip">
          {MOCK_TESTS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`gs-tab-item ${selectedTest.id === t.id ? "active" : ""}`}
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
        <div className="gs-px">
          {selectedTest.questions.map((q, idx) => (
            <div className="gs-card" key={q.id}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>CÂU {idx + 1}</div>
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
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#475569", lineHeight: 1.45 }}>
                  <strong>Giải thích:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}

          {!quizSubmitted ? (
            <button
              type="button"
              className="gs-btn-primary"
              onClick={() => {
                setQuizSubmitted(true);
                onAddXp?.({ xp: 20 });
              }}
            >
              Nộp bài & Chấm điểm
            </button>
          ) : (
            <div className="gs-card" style={{ textAlign: "center" }}>
              <strong style={{ fontSize: 18, color: "#FF3B30" }}>
                Kết quả: {score} / {selectedTest.questions.length} câu đúng (+20 XP)
              </strong>
              <button
                type="button"
                className="gs-btn-soft"
                style={{ marginTop: 12 }}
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

  // Subpage: Bài viết kiến thức
  if (view?.type === "article" && view.item) {
    const art = view.item;
    return (
      <div>
        <SubpageHeader title="Kiến thức tiếng Anh" onBack={closeSub} />
        <div className="gs-px">
          <div style={{ fontSize: 12, fontWeight: 700, color: "#FF3B30", marginBottom: 6 }}>{art.readTime}</div>
          <h2 style={{ margin: "0 0 14px", fontSize: 20, fontWeight: 800, lineHeight: 1.32, letterSpacing: -0.3 }}>
            {art.title}
          </h2>
          {art.paragraphs.map((p, i) => (
            <p key={i} style={{ margin: "0 0 14px", fontSize: 15, lineHeight: 1.65, color: "#334155" }}>
              {p}
            </p>
          ))}
          <button
            type="button"
            className="gs-btn-primary"
            style={{ marginTop: 8 }}
            onClick={() => openSub({ type: "paths", title: "Lộ trình học tập" })}
          >
            Vào lộ trình học bài bản →
          </button>
        </div>
      </div>
    );
  }

  const displayName = user?.name ? `Chào ${user.name}` : "Mục tiêu hôm nay · 10 phút";

  return (
    <div>
      {/* 1. Editorial Hero Card — 1 điểm nhấn Đỏ RedAI sang trọng duy nhất */}
      <section className="gs-hero">
        <div className="gs-hero-kicker">{displayName}</div>
        <h2 className="gs-hero-title">Luyện tiếng Anh chuẩn bản xứ mỗi ngày</h2>
        <p className="gs-hero-desc">
          Học theo lộ trình, chấm điểm viết bằng AI và ôn thẻ SRS tự động.
        </p>
        <div className="gs-hero-actions">
          <button
            type="button"
            className="gs-hero-btn-white"
            onClick={() => openSub({ type: "paths", title: "Lộ trình học tập" })}
          >
            Lộ trình học
          </button>
          <button
            type="button"
            className="gs-hero-btn-glass"
            onClick={() => openSub({ type: "practice", title: "Luyện tập cùng AI" })}
          >
            AI Chấm viết & SRS
          </button>
        </div>
      </section>

      {/* 2. Từ vựng cốt lõi — Horizontal Carousel thoáng, sạch, không hộp chữ tràn */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Từ vựng Tiếng Anh</h2>
          <button
            type="button"
            className="gs-see-all"
            onClick={() => openSub({ type: "all-vocab", title: "Tất cả từ vựng" })}
          >
            14 chủ đề <IconChevronRight />
          </button>
        </div>
        <div className="gs-carousel">
          {VOCAB_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              className="gs-vocab-tile"
              onClick={() => openSub({ type: "vocab", title: pack.label, item: pack })}
            >
              <div className="gs-vocab-tile-top">
                <IconBookOpen />
                <span className="gs-vocab-tile-count">{pack.words.length} mẫu</span>
              </div>
              <div>
                <h3 className="gs-vocab-tile-name">{pack.label}</h3>
                <p className="gs-vocab-tile-sub">{pack.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Thanh Kho đề thi thử nhẹ nhàng tinh tế */}
      <button
        type="button"
        className="gs-strip"
        onClick={() => openSub({ type: "tests", title: "Kho đề thi thử" })}
      >
        <div>
          <h3 className="gs-strip-title">Kho đề thi thử miễn phí</h3>
          <p className="gs-strip-desc">TOEIC, IELTS & ngữ pháp — chấm điểm tức thì</p>
        </div>
        <span className="gs-strip-link">Thi ngay →</span>
      </button>

      {/* 4. Ngữ pháp cốt lõi — Lưới 2x2 gọn gàng, 0 pill màu lặp lại */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Ngữ pháp cốt lõi</h2>
        </div>
        <div className="gs-grid-2">
          {GRAMMAR_CARDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="gs-grammar-tile"
              onClick={() => openSub({ type: "grammar", title: item.title, item })}
            >
              <h3 className="gs-grammar-name">{item.title}</h3>
              <p className="gs-grammar-code">{item.formula}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Kiến thức tiếng Anh — Editorial numbered list */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Mẹo học tiếng Anh</h2>
        </div>
        <div className="gs-list-group">
          {KNOWLEDGE_ARTICLES.map((art, idx) => (
            <button
              key={art.id}
              type="button"
              className="gs-list-row"
              onClick={() => openSub({ type: "article", title: art.title, item: art })}
            >
              <span className="gs-row-num">0{idx + 1}</span>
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
