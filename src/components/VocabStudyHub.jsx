import React, { useMemo, useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "./Icons";

const FALLBACK_DISTRACTORS = [
  "mục tiêu dài hạn",
  "thói quen hàng ngày",
  "kỹ năng giao tiếp",
  "trải nghiệm thực tế",
  "tự tin thuyết trình",
  "kế hoạch học tập",
];

function buildQuizOptions(currentWord, allWords) {
  const pool = allWords
    .filter((w) => w.meaning && w.meaning !== currentWord.meaning)
    .map((w) => w.meaning);
  const distractors = [...pool, ...FALLBACK_DISTRACTORS]
    .filter((m, i, arr) => m !== currentWord.meaning && arr.indexOf(m) === i)
    .slice(0, 3);
  const opts = [currentWord.meaning, ...distractors];
  // Deterministic shuffle based on word length
  return opts.sort((a, b) => a.localeCompare(b));
}

export default function VocabStudyHub({
  pack,
  token,
  onPromptLogin,
  onAddXp,
  onRecordProgress,
  onWordsChanged,
  onNotice,
}) {
  const [mode, setMode] = useState("list"); // list | flashcard | quiz | listen
  const [words, setWords] = useState(Array.isArray(pack?.words) ? pack.words : []);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState("");
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Listen & Type state
  const [listenIdx, setListenIdx] = useState(0);
  const [typedWord, setTypedWord] = useState("");
  const [listenResult, setListenResult] = useState(null); // null | 'correct' | 'wrong'

  // Add new word state
  const [addingOpen, setAddingOpen] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [newPhonetic, setNewPhonetic] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newExampleEn, setNewExampleEn] = useState("");
  const [newExampleVi, setNewExampleVi] = useState("");
  const [savingWord, setSavingWord] = useState(false);
  const [addErr, setAddErr] = useState("");

  const currentQuizWord = words[quizIdx] || null;
  const currentQuizOptions = useMemo(() => {
    if (!currentQuizWord) return [];
    return buildQuizOptions(currentQuizWord, words);
  }, [currentQuizWord, words]);

  async function handleAddWord(e) {
    e.preventDefault();
    if (!token) {
      onPromptLogin?.("Đăng nhập để thêm từ vựng mới vào chủ đề này.");
      return;
    }
    if (!newWord.trim() || !newMeaning.trim()) {
      setAddErr("Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt.");
      return;
    }
    setSavingWord(true);
    setAddErr("");
    try {
      const res = await apiRequest(`/api/v1/sections/${encodeURIComponent(pack.id)}/items`, {
        method: "POST",
        token,
        auth: true,
        body: {
          itemType: "word",
          title: newWord.trim(),
          phonetic: newPhonetic.trim(),
          meaning: newMeaning.trim(),
          exampleEn: newExampleEn.trim(),
          exampleVi: newExampleVi.trim(),
        },
      });
      const added = {
        id: res?.item?.id || `local-${Date.now()}`,
        word: newWord.trim(),
        phonetic: newPhonetic.trim(),
        meaning: newMeaning.trim(),
        exampleEn: newExampleEn.trim(),
        exampleVi: newExampleVi.trim(),
      };
      setWords((prev) => [...prev, added]);
      setNewWord("");
      setNewPhonetic("");
      setNewMeaning("");
      setNewExampleEn("");
      setNewExampleVi("");
      setAddingOpen(false);
      onWordsChanged?.();
      onNotice?.("Đã thêm từ vựng mới vào chủ đề!");
    } catch (err) {
      setAddErr(friendlyError(err));
    } finally {
      setSavingWord(false);
    }
  }

  function handleQuizPick(opt) {
    if (quizPicked || !currentQuizWord) return;
    const isCorrect = opt === currentQuizWord.meaning;
    const nextScore = isCorrect ? quizScore + 1 : quizScore;
    setQuizPicked(opt);
    setQuizScore(nextScore);

    setTimeout(() => {
      setQuizPicked("");
      if (quizIdx + 1 >= words.length) {
        setQuizDone(true);
        onAddXp?.({ xp: Math.max(10, nextScore * 10), words: nextScore });
        onRecordProgress?.(pack.id, words.length, words.length, nextScore * 10);
      } else {
        setQuizIdx((i) => i + 1);
      }
    }, 600);
  }

  function handleCheckListen(e) {
    e.preventDefault();
    const target = words[listenIdx];
    if (!target || !typedWord.trim()) return;
    const ok = typedWord.trim().toLowerCase() === String(target.word).trim().toLowerCase();
    setListenResult(ok ? "correct" : "wrong");
    if (ok) {
      onAddXp?.({ xp: 10, words: 1 });
      onRecordProgress?.(pack.id, listenIdx + 1, words.length, 100);
    }
  }

  const MODES = [
    { id: "list", label: `Danh sách (${words.length})` },
    { id: "flashcard", label: "Flashcard" },
    { id: "quiz", label: "Trắc nghiệm" },
    { id: "listen", label: "Nghe & Gõ" },
  ];

  return (
    <div>
      {/* 4 chế độ học tương tác */}
      <div className="gs-tab-strip">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`gs-tab-item ${mode === m.id ? "active" : ""}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="gs-px">
        {/* MODE 1: DANH SÁCH TỪ + THÊM TỪ MỚI */}
        {mode === "list" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: "#64748B" }}>{pack.subtitle}</p>
              <button
                type="button"
                className="gs-see-all"
                style={{ flexShrink: 0, marginLeft: 8 }}
                onClick={() => setAddingOpen((v) => !v)}
              >
                {addingOpen ? "Đóng" : "+ Thêm từ"}
              </button>
            </div>

            {addingOpen && (
              <form onSubmit={handleAddWord} className="gs-card">
                {addErr && <div className="gs-alert-error" style={{ margin: "0 0 10px" }}>{addErr}</div>}
                <label className="gs-field-label">Từ tiếng Anh *</label>
                <div className="gs-input-wrap" style={{ marginBottom: 8 }}>
                  <input placeholder="VD: strategy" value={newWord} onChange={(e) => setNewWord(e.target.value)} />
                </div>
                <label className="gs-field-label">Phiên âm (tùy chọn)</label>
                <div className="gs-input-wrap" style={{ marginBottom: 8 }}>
                  <input placeholder="VD: /ˈstrætədʒi/" value={newPhonetic} onChange={(e) => setNewPhonetic(e.target.value)} />
                </div>
                <label className="gs-field-label">Nghĩa tiếng Việt *</label>
                <div className="gs-input-wrap" style={{ marginBottom: 8 }}>
                  <input placeholder="VD: chiến lược" value={newMeaning} onChange={(e) => setNewMeaning(e.target.value)} />
                </div>
                <label className="gs-field-label">Câu ví dụ tiếng Anh (tùy chọn)</label>
                <div className="gs-input-wrap" style={{ marginBottom: 8 }}>
                  <input placeholder="VD: We need a clear strategy." value={newExampleEn} onChange={(e) => setNewExampleEn(e.target.value)} />
                </div>
                <label className="gs-field-label">Dịch ví dụ (tùy chọn)</label>
                <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
                  <input placeholder="VD: Chúng ta cần một chiến lược rõ ràng." value={newExampleVi} onChange={(e) => setNewExampleVi(e.target.value)} />
                </div>
                <button type="submit" className="gs-btn-primary" disabled={savingWord}>
                  {savingWord ? "Đang lưu..." : "Lưu từ vào chủ đề"}
                </button>
              </form>
            )}

            {words.length === 0 ? (
              <div className="gs-card" style={{ textAlign: "center", color: "#64748B", fontSize: 14 }}>
                Chưa có từ vựng nào. Bấm <strong>+ Thêm từ</strong> ở góc trên để thêm từ đầu tiên!
              </div>
            ) : (
              words.map((w, idx) => (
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
                        onRecordProgress?.(pack.id, idx + 1, words.length, 100);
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
        )}

        {/* MODE 2: FLASHCARD LẬT THẺ */}
        {mode === "flashcard" && (
          <div>
            {words.length === 0 ? (
              <div className="gs-card" style={{ textAlign: "center", color: "#64748B" }}>Chưa có từ để luyện Flashcard.</div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 10 }}>
                  <span>Thẻ {cardIdx + 1} / {words.length}</span>
                  <span style={{ color: "#059669" }}>Đã thuộc: {knownCount}</span>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFlipped((f) => !f)}
                  onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
                  className="gs-card"
                  style={{
                    minHeight: 220,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: 24,
                    cursor: "pointer",
                  }}
                >
                  {!flipped ? (
                    <>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: "#94A3B8", marginBottom: 10, letterSpacing: 0.5 }}>
                        CHẠM ĐỂ LẬT XEM NGHĨA
                      </span>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", marginBottom: 6 }}>
                        {words[cardIdx].word}
                      </div>
                      <div style={{ fontSize: 15, color: "#FF3B30", fontWeight: 600, marginBottom: 14 }}>
                        {words[cardIdx].phonetic}
                      </div>
                      <button
                        type="button"
                        className="gs-speak-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(words[cardIdx].word);
                        }}
                        aria-label="Phát âm từ"
                      >
                        <IconVolume />
                      </button>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: "#FF3B30", marginBottom: 8, letterSpacing: 0.5 }}>
                        NGHĨA & VÍ DỤ
                      </span>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", marginBottom: 10 }}>
                        {words[cardIdx].meaning}
                      </div>
                      {words[cardIdx].exampleEn && (
                        <p style={{ margin: "0 0 4px", fontSize: 14.5, color: "#334155", fontWeight: 600 }}>
                          {words[cardIdx].exampleEn}
                        </p>
                      )}
                      {words[cardIdx].exampleVi && (
                        <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>{words[cardIdx].exampleVi}</p>
                      )}
                    </>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button
                    type="button"
                    className="gs-btn-outline"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % words.length);
                    }}
                  >
                    Ôn lại sau
                  </button>
                  <button
                    type="button"
                    className="gs-btn-primary"
                    onClick={() => {
                      const nextKnown = Math.min(words.length, knownCount + 1);
                      setKnownCount(nextKnown);
                      onAddXp?.({ xp: 10, words: 1 });
                      onRecordProgress?.(pack.id, nextKnown, words.length, 100);
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % words.length);
                    }}
                  >
                    Đã thuộc (+10 XP)
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* MODE 3: TRẮC NGHIỆM NHANH */}
        {mode === "quiz" && (
          <div>
            {words.length === 0 ? (
              <div className="gs-card" style={{ textAlign: "center", color: "#64748B" }}>Chưa có từ để làm trắc nghiệm.</div>
            ) : quizDone ? (
              <div className="gs-card" style={{ textAlign: "center", padding: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>HOÀN THÀNH TRẮC NGHIỆM</div>
                <h3 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 800 }}>
                  {quizScore} / {words.length} câu đúng
                </h3>
                <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "#64748B" }}>
                  Điểm XP và tiến độ đã được lưu vào hồ sơ của bạn.
                </p>
                <button
                  type="button"
                  className="gs-btn-primary"
                  onClick={() => {
                    setQuizIdx(0);
                    setQuizScore(0);
                    setQuizPicked("");
                    setQuizDone(false);
                  }}
                >
                  Làm lại bài trắc nghiệm
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 10 }}>
                  <span>Câu {quizIdx + 1} / {words.length}</span>
                  <span>Điểm: {quizScore}</span>
                </div>
                <div className="gs-card" style={{ textAlign: "center", padding: 20 }}>
                  <div style={{ fontSize: 12, color: "#94A3B8", fontWeight: 700, marginBottom: 6 }}>CHỌN NGHĨA ĐÚNG CỦA TỪ</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>{currentQuizWord.word}</div>
                  <div style={{ fontSize: 13.5, color: "#FF3B30", marginTop: 2 }}>{currentQuizWord.phonetic}</div>
                </div>
                {currentQuizOptions.map((opt) => {
                  let cls = "gs-option-btn";
                  if (quizPicked) {
                    if (opt === currentQuizWord.meaning) cls += " correct";
                    else if (opt === quizPicked) cls += " wrong";
                  }
                  return (
                    <button key={opt} type="button" className={cls} onClick={() => handleQuizPick(opt)}>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MODE 4: NGHE & GÕ TỪ (DICTATION) */}
        {mode === "listen" && (
          <div>
            {words.length === 0 ? (
              <div className="gs-card" style={{ textAlign: "center", color: "#64748B" }}>Chưa có từ để luyện nghe gõ.</div>
            ) : (
              <form onSubmit={handleCheckListen} className="gs-card">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 12 }}>
                  <span>Từ {listenIdx + 1} / {words.length}</span>
                  <span>Gợi ý: {words[listenIdx].meaning}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 16 }}>
                  <button
                    type="button"
                    className="gs-btn-soft"
                    style={{ width: "auto", padding: "0 16px", height: 42 }}
                    onClick={() => speakEnglish(words[listenIdx].word, false)}
                  >
                    Nghe chuẩn 1x
                  </button>
                  <button
                    type="button"
                    className="gs-btn-outline"
                    style={{ width: "auto", padding: "0 16px", height: 42 }}
                    onClick={() => speakEnglish(words[listenIdx].word, true)}
                  >
                    Nghe chậm 0.7x
                  </button>
                </div>

                <label className="gs-field-label">Gõ lại từ tiếng Anh bạn vừa nghe</label>
                <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Nhập từ tiếng Anh..."
                    value={typedWord}
                    onChange={(e) => {
                      setTypedWord(e.target.value);
                      setListenResult(null);
                    }}
                  />
                </div>

                {listenResult === "correct" && (
                  <div className="gs-alert-notice" style={{ margin: "0 0 12px" }}>
                    Chính xác! <strong>{words[listenIdx].word}</strong> ({words[listenIdx].meaning}) (+10 XP)
                  </div>
                )}
                {listenResult === "wrong" && (
                  <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>
                    Chưa khớp. Đáp án đúng là: <strong>{words[listenIdx].word}</strong>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button type="submit" className="gs-btn-primary">Kiểm tra</button>
                  <button
                    type="button"
                    className="gs-btn-outline"
                    onClick={() => {
                      setListenIdx((i) => (i + 1) % words.length);
                      setTypedWord("");
                      setListenResult(null);
                    }}
                  >
                    Từ tiếp theo →
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
