import React, { useEffect, useState } from "react";
import { GRAMMAR_CARDS, KNOWLEDGE_ARTICLES, MOCK_TESTS, VOCAB_PACKS } from "../data/catalogData";
import { VOCAB_TOPICS } from "../data/topicsData";
import { apiRequest, friendlyError } from "../services/apiClient";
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

function mapSectionsToCatalog(sections) {
  const packs = [];
  const topics = [];
  const grammars = [];
  const exams = [];
  const tips = [];
  const customs = [];

  for (const s of sections || []) {
    const items = Array.isArray(s.items) ? s.items : [];
    if (s.type === "vocab_pack") {
      packs.push({
        id: s.id,
        label: s.title,
        subtitle: s.subtitle || "",
        badge: s.badge || "VOCAB",
        words: items.map((i) => ({
          id: i.id,
          word: i.title,
          phonetic: i.phonetic || "",
          meaning: i.meaning || "",
          exampleEn: i.exampleEn || "",
          exampleVi: i.exampleVi || "",
        })),
      });
    } else if (s.type === "vocab_topic") {
      topics.push({
        id: s.id,
        name: s.title,
        count: Number(s.metadata?.displayCount || items.length || s.itemCount || 0),
        words: items.map((i) => ({
          id: i.id,
          word: i.title,
          phonetic: i.phonetic || "",
          meaning: i.meaning || "",
          exampleEn: i.exampleEn || "",
          exampleVi: i.exampleVi || "",
        })),
      });
    } else if (s.type === "grammar") {
      grammars.push({
        id: s.id,
        title: s.title,
        tag: s.badge || "Ngữ pháp",
        formula: s.metadata?.formula || s.subtitle || "",
        concept: s.metadata?.concept || s.subtitle || "",
        examples: items.map((i) => ({ en: i.exampleEn || i.title, vi: i.exampleVi || i.meaning || "" })),
      });
    } else if (s.type === "exam") {
      exams.push({
        id: s.id,
        title: s.title,
        badge: s.badge || s.title,
        questions: items.map((i) => ({
          id: i.id,
          prompt: i.title,
          options: Array.isArray(i.extra?.options) ? i.extra.options : [],
          answer: i.extra?.answer || "",
          explanation: i.content || "",
        })),
      });
    } else if (s.type === "tip") {
      tips.push({
        id: s.id,
        title: s.title,
        summary: s.subtitle || "",
        readTime: s.badge || "3 phút đọc",
        paragraphs: Array.isArray(s.metadata?.paragraphs) ? s.metadata.paragraphs : [s.subtitle || ""],
      });
    } else if (s.type === "custom") {
      customs.push({
        id: s.id,
        label: s.title,
        subtitle: s.subtitle || "Phần học tự tạo",
        badge: s.badge || "Tự tạo",
        words: items.map((i) => ({
          id: i.id,
          word: i.title,
          phonetic: i.phonetic || "",
          meaning: i.meaning || i.content || "",
          exampleEn: i.exampleEn || "",
          exampleVi: i.exampleVi || "",
        })),
      });
    }
  }
  return { packs, topics, grammars, exams, tips, customs };
}

export default function HomePage({ token, user, onPromptLogin, onNotice, onAddXp, onSubHeaderChange }) {
  const [view, setView] = useState(null);
  const [vocabPacks, setVocabPacks] = useState(VOCAB_PACKS);
  const [vocabTopics, setVocabTopics] = useState(VOCAB_TOPICS);
  const [grammarCards, setGrammarCards] = useState(GRAMMAR_CARDS);
  const [mockTests, setMockTests] = useState(MOCK_TESTS);
  const [articles, setArticles] = useState(KNOWLEDGE_ARTICLES);
  const [customSections, setCustomSections] = useState([]);
  const [myPrimaryPath, setMyPrimaryPath] = useState(null);

  const [selectedTest, setSelectedTest] = useState(MOCK_TESTS[0]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Add section form state
  const [newType, setNewType] = useState("custom");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newWord, setNewWord] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [savingSection, setSavingSection] = useState(false);
  const [sectionErr, setSectionErr] = useState("");

  async function loadBackendCatalog() {
    try {
      const res = await apiRequest("/api/v1/sections?includeItems=true", { token });
      if (Array.isArray(res?.sections) && res.sections.length > 0) {
        const mapped = mapSectionsToCatalog(res.sections);
        if (mapped.packs.length) setVocabPacks(mapped.packs);
        if (mapped.topics.length) setVocabTopics(mapped.topics);
        if (mapped.grammars.length) setGrammarCards(mapped.grammars);
        if (mapped.exams.length) {
          setMockTests(mapped.exams);
          setSelectedTest(mapped.exams[0]);
        }
        if (mapped.tips.length) setArticles(mapped.tips);
        setCustomSections(mapped.customs);
      }
    } catch {}
  }

  useEffect(() => {
    loadBackendCatalog();
  }, [token]);

  useEffect(() => {
    if (!token) {
      setMyPrimaryPath(null);
      return;
    }
    apiRequest("/api/v1/me/paths", { token, auth: true })
      .then((res) => {
        if (Array.isArray(res?.paths) && res.paths.length > 0) {
          setMyPrimaryPath(res.paths[0]);
        }
      })
      .catch(() => {});
  }, [token]);

  function openSub(nextView) {
    setView(nextView);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setSectionErr("");
    onSubHeaderChange?.(nextView ? nextView.title : null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeSub() {
    setView(null);
    onSubHeaderChange?.(null);
  }

  async function recordSectionProgress(sectionId, completedItems = 1, totalItems = 1, score = 0) {
    if (!token || !sectionId) return;
    try {
      await apiRequest(`/api/v1/sections/${encodeURIComponent(sectionId)}/progress`, {
        method: "POST",
        token,
        auth: true,
        body: { completedItems, totalItems, score, xpEarned: 10, wordsLearned: 1 },
      });
    } catch {}
  }

  async function handleCreateSection(e) {
    e.preventDefault();
    if (!token) {
      onPromptLogin?.("Đăng nhập để thêm phần học mới vào hệ thống.");
      return;
    }
    if (!newTitle.trim()) {
      setSectionErr("Vui lòng nhập tên phần học.");
      return;
    }
    setSavingSection(true);
    setSectionErr("");
    try {
      const items = newWord.trim()
        ? [{ itemType: "word", title: newWord.trim(), meaning: newMeaning.trim() || "Từ vựng mới" }]
        : [];
      await apiRequest("/api/v1/sections", {
        method: "POST",
        token,
        auth: true,
        body: {
          type: newType,
          title: newTitle.trim(),
          subtitle: newSubtitle.trim() || "Phần học do học viên tạo",
          badge: newType === "vocab_topic" ? "Chủ đề mới" : "Tự tạo",
          items,
        },
      });
      setNewTitle("");
      setNewSubtitle("");
      setNewWord("");
      setNewMeaning("");
      await loadBackendCatalog();
      onNotice?.("Đã thêm phần học mới vào hệ thống!");
      closeSub();
    } catch (err) {
      setSectionErr(friendlyError(err));
    } finally {
      setSavingSection(false);
    }
  }

  // Subpage: Thêm phần học mới (gọi POST /api/v1/sections)
  if (view?.type === "add-section") {
    return (
      <div>
        <SubpageHeader title="Thêm phần học mới" onBack={closeSub} />
        <div className="gs-px">
          {sectionErr && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{sectionErr}</div>}
          <form onSubmit={handleCreateSection} className="gs-card">
            <label className="gs-field-label">Loại phần học</label>
            <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                style={{ width: "100%", border: 0, background: "transparent", fontSize: 14.5, color: "#0F172A", outline: "none" }}
              >
                <option value="custom">Phần học tự chọn</option>
                <option value="vocab_topic">Chủ đề từ vựng mới</option>
                <option value="vocab_pack">Bộ từ vựng mới</option>
                <option value="grammar">Chuyên đề ngữ pháp</option>
              </select>
            </div>

            <label className="gs-field-label">Tên phần học *</label>
            <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
              <input
                type="text"
                placeholder="VD: Tiếng Anh phỏng vấn IT"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <label className="gs-field-label">Mô tả ngắn</label>
            <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
              <input
                type="text"
                placeholder="VD: Các cụm từ hay dùng khi trả lời phỏng vấn"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
              />
            </div>

            <label className="gs-field-label">Từ vựng / Mục đầu tiên (tùy chọn)</label>
            <div className="gs-input-wrap" style={{ marginBottom: 8 }}>
              <input
                type="text"
                placeholder="VD: collaborate"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
              />
            </div>
            <div className="gs-input-wrap" style={{ marginBottom: 16 }}>
              <input
                type="text"
                placeholder="Nghĩa tiếng Việt: hợp tác, làm việc nhóm"
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
              />
            </div>

            <button type="submit" className="gs-btn-primary" disabled={savingSection}>
              {savingSection ? "Đang lưu..." : "Lưu phần học lên máy chủ"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Subpage: Tất cả chủ đề từ vựng
  if (view?.type === "all-vocab") {
    const totalWords = vocabTopics.reduce((sum, t) => sum + t.count, 0);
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
              <span className="gs-stat-val">{vocabTopics.length}</span>
              <span className="gs-stat-lbl">Chủ đề</span>
            </div>
            <div className="gs-stat-cell">
              <span className="gs-stat-val">Live</span>
              <span className="gs-stat-lbl">Đồng bộ DB</span>
            </div>
          </div>
        </div>
        <div className="gs-section-head">
          <h2 className="gs-section-title">Chọn chủ đề học</h2>
          <button type="button" className="gs-see-all" onClick={() => openSub({ type: "add-section", title: "Thêm phần học mới" })}>
            + Thêm chủ đề
          </button>
        </div>
        <div className="gs-grid-2">
          {vocabTopics.map((t) => (
            <button
              key={t.id}
              type="button"
              className="gs-grammar-tile"
              onClick={() => openSub({ type: "vocab", title: t.name, item: { id: t.id, label: t.name, subtitle: `${t.count} từ vựng chủ đề ${t.name}`, words: t.words } })}
            >
              <span className="gs-grammar-name">{t.name}</span>
              <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600 }}>{t.count} từ ›</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Subpage: Chi tiết bộ từ vựng / phần học
  if (view?.type === "vocab" && view.item) {
    const pack = view.item;
    return (
      <div>
        <SubpageHeader title={`Từ vựng · ${pack.label}`} onBack={closeSub} />
        <div className="gs-px">
          <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "#475569" }}>{pack.subtitle}</p>
          {(pack.words || []).length === 0 ? (
            <div className="gs-card" style={{ color: "#64748B", fontSize: 14 }}>
              Chưa có mục từ vựng nào trong phần học này.
            </div>
          ) : (
            pack.words.map((w, idx) => (
              <div className="gs-word-card" key={w.id || w.word || idx}>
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
                      recordSectionProgress(pack.id, idx + 1, pack.words.length, 100);
                    }}
                    aria-label={`Phát âm ${w.word}`}
                  >
                    <IconVolume />
                  </button>
                </div>
                <p style={{ margin: "4px 0 3px", fontSize: 14.5, fontWeight: 700 }}>{w.meaning}</p>
                {w.exampleEn && <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#334155" }}>{w.exampleEn}</p>}
                {w.exampleVi && <p style={{ margin: 0, fontSize: 12.5, color: "#64748B" }}>{w.exampleVi}</p>}
              </div>
            ))
          )}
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
          {(g.examples || []).map((ex, idx) => (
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
  if (view?.type === "tests" && selectedTest) {
    const score = selectedTest.questions.filter((q) => quizAnswers[q.id] === q.answer).length;
    return (
      <div>
        <SubpageHeader title="Kho đề thi thử" onBack={closeSub} />
        <div className="gs-tab-strip">
          {mockTests.map((t) => (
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
                recordSectionProgress(selectedTest.id, selectedTest.questions.length, selectedTest.questions.length, score);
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
          {(art.paragraphs || []).map((p, i) => (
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

  const displayName = user?.name ? `Chào ${user.name}` : "Mục tiêu hôm nay · 15 phút";

  return (
    <div>
      {/* 1. Editorial Hero Card — Hiển thị lộ trình cá nhân đang học từ Backend */}
      <section className="gs-hero">
        <div className="gs-hero-kicker">
          {myPrimaryPath ? `Lộ trình của bạn · ${myPrimaryPath.progressPercent}%` : displayName}
        </div>
        <h2 className="gs-hero-title">
          {myPrimaryPath ? myPrimaryPath.title : "Luyện tiếng Anh chuẩn bản xứ mỗi ngày"}
        </h2>
        <p className="gs-hero-desc">
          {myPrimaryPath
            ? `Đã hoàn thành ${myPrimaryPath.completedLessons}/${myPrimaryPath.totalLessons} bài · Mục tiêu ${myPrimaryPath.dailyGoalMinutes} phút/ngày.`
            : "Học theo lộ trình cá nhân, chấm điểm viết bằng AI và ôn thẻ SRS tự động."}
        </p>
        <div className="gs-hero-actions">
          <button
            type="button"
            className="gs-hero-btn-white"
            onClick={() => openSub({ type: "paths", title: "Lộ trình học tập" })}
          >
            {myPrimaryPath ? "Tiếp tục lộ trình" : "Lộ trình học"}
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

      {/* 2. Từ vựng cốt lõi — Dữ liệu sống từ GET /api/v1/sections */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Từ vựng Tiếng Anh</h2>
          <button
            type="button"
            className="gs-see-all"
            onClick={() => openSub({ type: "all-vocab", title: "Tất cả từ vựng" })}
          >
            {vocabTopics.length} chủ đề <IconChevronRight />
          </button>
        </div>
        <div className="gs-carousel">
          {vocabPacks.map((pack) => (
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

      {/* 3. Phần học bổ sung / Tự tạo (cho phép thêm phần học mới) */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Phần học mở rộng</h2>
          <button
            type="button"
            className="gs-see-all"
            onClick={() => openSub({ type: "add-section", title: "Thêm phần học mới" })}
          >
            + Thêm phần học
          </button>
        </div>
        {customSections.length > 0 ? (
          <div className="gs-list-group" style={{ marginBottom: 14 }}>
            {customSections.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className="gs-list-row"
                onClick={() => openSub({ type: "vocab", title: sec.label, item: sec })}
              >
                <span className="gs-row-num">0{idx + 1}</span>
                <div className="gs-row-body">
                  <h3 className="gs-row-title">{sec.label}</h3>
                  <p className="gs-row-desc">{sec.subtitle}</p>
                </div>
                <IconChevronRight />
              </button>
            ))}
          </div>
        ) : (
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
        )}
      </section>

      {customSections.length > 0 && (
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
      )}

      {/* 4. Ngữ pháp cốt lõi */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Ngữ pháp cốt lõi</h2>
        </div>
        <div className="gs-grid-2">
          {grammarCards.map((item) => (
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

      {/* 5. Mẹo học tiếng Anh */}
      <section className="gs-section">
        <div className="gs-section-head">
          <h2 className="gs-section-title">Mẹo học tiếng Anh</h2>
        </div>
        <div className="gs-list-group">
          {articles.map((art, idx) => (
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
