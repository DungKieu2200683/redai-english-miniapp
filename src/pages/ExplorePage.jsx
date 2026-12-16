import React, { useEffect, useState } from "react";
import { apiRequest, createUuidHex, friendlyError } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { SubpageHeader } from "../components/AppHeader";
import { IconChevronRight, IconVolume } from "../components/Icons";

const PREVIEW_PATHS = [
  { id: "p1", title: "Giao tiếp tiếng Anh cơ bản", description: "Phát âm, chào hỏi và tình huống hàng ngày" },
  { id: "p2", title: "Tiếng Anh công sở thực chiến", description: "Email, họp nhóm và thuyết trình ngắn gọn" },
  { id: "p3", title: "Luyện nền tảng TOEIC 500+", description: "Ngữ pháp trọng tâm và từ vựng văn phòng" },
];

export default function ExplorePage({ token, onPromptLogin, onNotice, onSubHeaderChange }) {
  const [paths, setPaths] = useState(null);
  const [myPaths, setMyPaths] = useState([]);
  const [activePath, setActivePath] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customGoal, setCustomGoal] = useState("15");

  useEffect(() => {
    loadPaths();
  }, [token]);

  async function loadPaths() {
    setBusy(true);
    setError("");
    try {
      const [pubData, mineData] = await Promise.all([
        apiRequest("/api/v1/paths", { token }),
        token ? apiRequest("/api/v1/me/paths", { token, auth: true }).catch(() => ({ paths: [] })) : Promise.resolve({ paths: [] }),
      ]);
      if (Array.isArray(pubData.paths)) setPaths(pubData.paths);
      if (Array.isArray(mineData.paths)) setMyPaths(mineData.paths);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function enrollPath(pathId) {
    if (!token) {
      onPromptLogin?.("Đăng nhập để thêm lộ trình vào danh sách cá nhân.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/me/paths/enroll", {
        method: "POST",
        token,
        auth: true,
        body: { pathId, dailyGoalMinutes: 15, isPrimary: true },
      });
      await loadPaths();
      onNotice?.("Đã đặt làm lộ trình học chính của bạn!");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCustomPath(e) {
    e.preventDefault();
    if (!token) {
      onPromptLogin?.("Đăng nhập để tạo lộ trình học cá nhân.");
      return;
    }
    if (!customTitle.trim()) {
      setError("Vui lòng nhập tên lộ trình.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/me/paths/custom", {
        method: "POST",
        token,
        auth: true,
        body: {
          title: customTitle.trim(),
          description: customDesc.trim() || "Lộ trình tự thiết kế theo mục tiêu cá nhân",
          dailyGoalMinutes: Number(customGoal) || 15,
          isPrimary: true,
          lessons: [
            { title: "Bài 1: Mục tiêu & Từ vựng nền tảng", description: "Khởi động lộ trình cá nhân" },
          ],
        },
      });
      setCustomTitle("");
      setCustomDesc("");
      setCreatingCustom(false);
      await loadPaths();
      onNotice?.("Đã tạo lộ trình cá nhân mới!");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function openPath(id) {
    if (!token) {
      onPromptLogin("Đăng nhập để mở bài học và lưu tiến độ trong lộ trình này.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest("/api/v1/paths/" + encodeURIComponent(id), { token, auth: true });
      if (!data.path || !Array.isArray(data.lessons)) throw new Error("INVALID");
      setActivePath(data);
      setActiveLesson(null);
      onSubHeaderChange?.(data.path.title);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function openLesson(id) {
    setBusy(true);
    setError("");
    try {
      const [detail, exData] = await Promise.all([
        apiRequest("/api/v1/lessons/" + encodeURIComponent(id), { token, auth: true }),
        apiRequest("/api/v1/lessons/" + encodeURIComponent(id) + "/exercises", { token, auth: true }),
      ]);
      setActiveLesson(detail);
      setExercises(exData.exercises || []);
      setAnswers({});
      setResults({});
      onSubHeaderChange?.(detail.lesson.title);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitExercise(ex) {
    const answer = answers[ex.id];
    if (!answer?.trim()) {
      setError("Vui lòng chọn hoặc nhập câu trả lời trước khi nộp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest("/api/v1/exercises/" + encodeURIComponent(ex.id) + "/attempts", {
        method: "POST",
        token,
        auth: true,
        body: { answer, attemptId: createUuidHex() },
      });
      setResults((prev) => ({ ...prev, [ex.id]: res }));
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function completeLesson() {
    if (!activeLesson?.lesson?.id) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/lessons/" + encodeURIComponent(activeLesson.lesson.id) + "/complete", {
        method: "POST",
        token,
        auth: true,
      });
      onNotice?.("Đã ghi nhận hoàn thành bài học.");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  if (activeLesson) {
    return (
      <div>
        <SubpageHeader
          title={activeLesson.lesson.title}
          onBack={() => {
            setActiveLesson(null);
            onSubHeaderChange?.(activePath?.path?.title || null);
          }}
        />
        <div className="gs-px">
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          {activeLesson.lesson.description && (
            <p style={{ margin: "0 0 14px", fontSize: 13.5, color: "#475467" }}>{activeLesson.lesson.description}</p>
          )}

          <h3 className="gs-section-title" style={{ marginBottom: 8 }}>Từ vựng</h3>
          {activeLesson.vocabulary.length === 0 ? (
            <div className="gs-card">Chưa có từ vựng trong bài này.</div>
          ) : (
            activeLesson.vocabulary.map((v) => (
              <div className="gs-word-card" key={v.id}>
                <div className="gs-word-head">
                  <div>
                    <strong style={{ fontSize: 16 }}>{v.word}</strong>{" "}
                    <span style={{ fontSize: 13.5, color: "#FF3B30" }}>{v.phonetic}</span>
                  </div>
                  <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(v.word)} aria-label={`Phát âm ${v.word}`}>
                    <IconVolume />
                  </button>
                </div>
                <p style={{ margin: "6px 0 4px", fontWeight: 700, fontSize: 14 }}>{v.meaning}</p>
                {v.exampleEn && <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#344054" }}>{v.exampleEn}</p>}
                {v.exampleVi && <p style={{ margin: 0, fontSize: 12.5, color: "#667085" }}>{v.exampleVi}</p>}
              </div>
            ))
          )}

          <h3 className="gs-section-title" style={{ margin: "16px 0 8px" }}>Ngữ pháp</h3>
          {activeLesson.grammar.length === 0 ? (
            <div className="gs-card">Chưa có ngữ pháp trong bài này.</div>
          ) : (
            activeLesson.grammar.map((g) => (
              <div className="gs-card" key={g.id}>
                <strong style={{ fontSize: 15, display: "block", marginBottom: 4 }}>{g.title}</strong>
                <p style={{ margin: "0 0 4px", fontSize: 14, color: "#344054" }}>{g.explanation}</p>
                {g.exampleEn && <p style={{ margin: 0, fontSize: 13.5, color: "#FF3B30", fontWeight: 600 }}>{g.exampleEn}</p>}
              </div>
            ))
          )}

          <h3 className="gs-section-title" style={{ margin: "16px 0 8px" }}>Bài tập</h3>
          {exercises.length === 0 ? (
            <div className="gs-card">Chưa có bài tập trong bài này.</div>
          ) : (
            exercises.map((ex, idx) => (
              <div className="gs-card" key={ex.id}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#FF3B30", marginBottom: 6 }}>CÂU {idx + 1}</div>
                <p style={{ margin: "0 0 10px", fontSize: 14.5, fontWeight: 700 }}>{ex.prompt}</p>
                {Array.isArray(ex.options) && ex.options.length > 0 && ex.options.every((o) => typeof o === "string") ? (
                  ex.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`gs-option-btn ${answers[ex.id] === opt ? "selected" : ""}`}
                      onClick={() => setAnswers((prev) => ({ ...prev, [ex.id]: opt }))}
                    >
                      <span>{opt}</span>
                    </button>
                  ))
                ) : (
                  <div className="gs-input-wrap" style={{ marginBottom: 10 }}>
                    <input
                      aria-label="Câu trả lời"
                      placeholder="Nhập câu trả lời..."
                      value={answers[ex.id] || ""}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                    />
                  </div>
                )}
                <button type="button" className="gs-btn-primary" disabled={busy} onClick={() => submitExercise(ex)}>
                  Kiểm tra đáp án
                </button>
                {results[ex.id] && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 10,
                      borderRadius: 10,
                      background: results[ex.id].correct ? "#ECFDF3" : "#FEF3F2",
                      color: results[ex.id].correct ? "#027A48" : "#B42318",
                      fontSize: 13.5,
                      fontWeight: 600,
                    }}
                  >
                    {results[ex.id].correct ? "Chính xác! " : "Chưa đúng. "}
                    {results[ex.id].explanation || ""}
                  </div>
                )}
              </div>
            ))
          )}

          {exercises.length > 0 && (
            <button type="button" className="gs-btn-soft" disabled={busy} onClick={completeLesson}>
              Hoàn thành bài học
            </button>
          )}
        </div>
      </div>
    );
  }

  if (activePath) {
    const isEnrolled = myPaths.some((p) => p.id === activePath.path.id);
    return (
      <div>
        <SubpageHeader
          title={activePath.path.title}
          onBack={() => {
            setActivePath(null);
            onSubHeaderChange?.(null);
          }}
        />
        <div className="gs-px" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={isEnrolled ? "gs-btn-soft" : "gs-btn-primary"}
            disabled={busy}
            onClick={() => enrollPath(activePath.path.id)}
          >
            {isEnrolled ? "Đang theo học · Đặt làm lộ trình chính" : "Theo học lộ trình này"}
          </button>
        </div>
        <div className="gs-list-group">
          {activePath.lessons.length === 0 ? (
            <div style={{ padding: 16, color: "#667085", fontSize: 14 }}>Chưa có bài học trong lộ trình này.</div>
          ) : (
            activePath.lessons.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="gs-list-row"
                disabled={busy}
                onClick={() => openLesson(item.id)}
              >
                <div className="gs-row-icon">{idx + 1}</div>
                <div className="gs-row-body">
                  <h3 className="gs-row-title">{item.title}</h3>
                  <p className="gs-row-desc">{item.description || "Bấm để học bài"}</p>
                </div>
                <IconChevronRight />
              </button>
            ))
          )}
        </div>
      </div>
    );
  }

  const displayList = paths || PREVIEW_PATHS;

  return (
    <div>
      {token && (
        <div style={{ marginBottom: 18 }}>
          <div className="gs-section-head">
            <h2 className="gs-section-title">Lộ trình của tôi</h2>
            <button
              type="button"
              className="gs-see-all"
              onClick={() => setCreatingCustom((v) => !v)}
            >
              {creatingCustom ? "Đóng" : "+ Tạo lộ trình riêng"}
            </button>
          </div>

          {creatingCustom && (
            <div className="gs-px" style={{ marginBottom: 12 }}>
              <form onSubmit={handleCreateCustomPath} className="gs-card">
                <label className="gs-field-label">Tên lộ trình cá nhân *</label>
                <div className="gs-input-wrap" style={{ marginBottom: 10 }}>
                  <input
                    type="text"
                    placeholder="VD: Giao tiếp đi du lịch trong 30 ngày"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                  />
                </div>
                <label className="gs-field-label">Mô tả mục tiêu</label>
                <div className="gs-input-wrap" style={{ marginBottom: 10 }}>
                  <input
                    type="text"
                    placeholder="VD: Luyện 15 phút mỗi tối trước khi ngủ"
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                  />
                </div>
                <label className="gs-field-label">Mục tiêu mỗi ngày (phút)</label>
                <div className="gs-input-wrap" style={{ marginBottom: 12 }}>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                  />
                </div>
                <button type="submit" className="gs-btn-primary" disabled={busy}>
                  {busy ? "Đang tạo..." : "Tạo lộ trình cá nhân"}
                </button>
              </form>
            </div>
          )}

          {myPaths.length === 0 ? (
            <div className="gs-px">
              <div className="gs-card" style={{ fontSize: 13.5, color: "#64748B" }}>
                Bạn chưa đăng ký lộ trình nào. Chọn một lộ trình bên dưới hoặc bấm <strong>+ Tạo lộ trình riêng</strong>.
              </div>
            </div>
          ) : (
            <div className="gs-list-group">
              {myPaths.map((mp, idx) => (
                <button
                  key={mp.id}
                  type="button"
                  className="gs-list-row"
                  disabled={busy}
                  onClick={() => openPath(mp.id)}
                >
                  <span className="gs-row-num" style={{ color: "#FF3B30" }}>
                    {mp.progressPercent}%
                  </span>
                  <div className="gs-row-body">
                    <h3 className="gs-row-title">{mp.title}</h3>
                    <p className="gs-row-desc">
                      {mp.completedLessons}/{mp.totalLessons} bài · {mp.dailyGoalMinutes} phút/ngày
                      {mp.isPrimary ? " · Đang học chính" : ""}
                    </p>
                  </div>
                  <IconChevronRight />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="gs-section-head">
        <h2 className="gs-section-title">Tất cả lộ trình</h2>
        {!token && <span className="gs-row-meta">Khách vãng lai</span>}
      </div>

      {error && (
        <div className="gs-alert-error">
          <span>{error}</span>
          <button type="button" className="gs-chip" onClick={loadPaths}>Thử lại</button>
        </div>
      )}

      {token && busy && !paths ? (
        <div className="gs-px"><div className="gs-card">Đang tải lộ trình…</div></div>
      ) : (
        <div className="gs-list-group">
          {displayList.length === 0 && (
            <div style={{ padding: 16, fontSize: 14, color: "#667085" }}>Chưa có lộ trình nào được xuất bản.</div>
          )}
          {displayList.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="gs-list-row"
              disabled={busy}
              onClick={() => openPath(item.id)}
            >
              <div className="gs-row-icon">{String(idx + 1).padStart(2, "0")}</div>
              <div className="gs-row-body">
                <h3 className="gs-row-title">{item.title}</h3>
                <p className="gs-row-desc">{item.description}</p>
              </div>
              <IconChevronRight />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
