import React, { useEffect, useState } from "react";
import { apiRequest, createUuidHex, friendlyError } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { SubpageHeader } from "../components/AppHeader";
import { IconVolume } from "../components/Icons";

export default function ExplorePage({ token, onNeedLogin, onNotice, onSubHeaderChange }) {
  const [paths, setPaths] = useState(null);
  const [activePath, setActivePath] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    if (paths !== null) return;
    loadPaths();
  }, [token]);

  async function loadPaths() {
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest("/api/v1/paths", { token, auth: true });
      if (!Array.isArray(data.paths)) throw new Error("INVALID");
      setPaths(data.paths);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function openPath(id) {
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
      if (!detail.lesson || !Array.isArray(detail.vocabulary) || !Array.isArray(detail.grammar) || !Array.isArray(exData.exercises)) {
        throw new Error("INVALID");
      }
      setActiveLesson(detail);
      setExercises(exData.exercises);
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
      const attemptId = createUuidHex();
      const res = await apiRequest("/api/v1/exercises/" + encodeURIComponent(ex.id) + "/attempts", {
        method: "POST",
        token,
        auth: true,
        body: { answer, attemptId },
      });
      if (typeof res.correct !== "boolean") throw new Error("UNCERTAIN");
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
      onNotice?.("Chúc mừng! Đã ghi nhận hoàn thành bài học.");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="gs-px">
        <div className="gs-hero-card">
          <span className="gs-hero-chip">LỘ TRÌNH CÁ NHÂN HÓA</span>
          <h2>Học tiếng Anh theo lộ trình bài bản</h2>
          <p>Đăng nhập tài khoản RedAI English để mở khóa toàn bộ bài học, bài tập chấm điểm và lưu tiến độ.</p>
        </div>
        <div className="gs-card">
          <p style={{ margin: "0 0 14px", fontSize: 14, color: "#646A82" }}>
            Bạn vẫn có thể học từ vựng, ngữ pháp và làm đề thi thử miễn phí tại Trang chủ bất cứ lúc nào.
          </p>
          <button type="button" className="gs-btn-primary" onClick={onNeedLogin}>
            Đăng nhập để mở Lộ trình
          </button>
        </div>
      </div>
    );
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
        <div className="gs-px" style={{ paddingTop: 14 }}>
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          <div className="gs-hero-card">
            <span className="gs-hero-chip">BÀI HỌC</span>
            <h2>{activeLesson.lesson.title}</h2>
            <p>{activeLesson.lesson.description}</p>
          </div>

          <h3 className="gs-section-title" style={{ marginBottom: 10 }}>Từ vựng trong bài</h3>
          {activeLesson.vocabulary.length === 0 ? (
            <div className="gs-card">Chưa có từ vựng trong bài này.</div>
          ) : (
            activeLesson.vocabulary.map((v) => (
              <div className="gs-word-card" key={v.id}>
                <div className="gs-word-head">
                  <div>
                    <strong style={{ fontSize: 16.5 }}>{v.word}</strong>{" "}
                    <span style={{ fontSize: 13.5, color: "#6C5CE7" }}>{v.phonetic}</span>
                  </div>
                  <button type="button" className="gs-speak-btn" onClick={() => speakEnglish(v.word)} aria-label={`Phát âm ${v.word}`}>
                    <IconVolume />
                  </button>
                </div>
                <p style={{ margin: "6px 0 4px", fontWeight: 700, fontSize: 14 }}>{v.meaning}</p>
                {v.exampleEn && <p style={{ margin: "0 0 2px", fontSize: 13.5, color: "#374151" }}>{v.exampleEn}</p>}
                {v.exampleVi && <p style={{ margin: 0, fontSize: 12.5, color: "#646A82" }}>{v.exampleVi}</p>}
              </div>
            ))
          )}

          <h3 className="gs-section-title" style={{ margin: "18px 0 10px" }}>Ngữ pháp trọng tâm</h3>
          {activeLesson.grammar.length === 0 ? (
            <div className="gs-card">Chưa có ngữ pháp trong bài này.</div>
          ) : (
            activeLesson.grammar.map((g) => (
              <div className="gs-card" key={g.id}>
                <strong style={{ fontSize: 15.5, display: "block", marginBottom: 6 }}>{g.title}</strong>
                <p style={{ margin: "0 0 6px", fontSize: 14, color: "#374151", lineHeight: 1.5 }}>{g.explanation}</p>
                {g.exampleEn && <p style={{ margin: 0, fontSize: 13.5, color: "#6C5CE7", fontWeight: 600 }}>{g.exampleEn}</p>}
              </div>
            ))
          )}

          <h3 className="gs-section-title" style={{ margin: "18px 0 10px" }}>Bài tập thực hành</h3>
          {exercises.length === 0 ? (
            <div className="gs-card">Chưa có bài tập trong bài này.</div>
          ) : (
            exercises.map((ex, idx) => (
              <div className="gs-card" key={ex.id}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#6C5CE7", marginBottom: 6 }}>BÀI TẬP {idx + 1}</div>
                <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700 }}>{ex.prompt}</p>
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
                      placeholder="Nhập câu trả lời của bạn..."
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
                      borderRadius: 12,
                      background: results[ex.id].correct ? "#DCFCE7" : "#FEE2E2",
                      color: results[ex.id].correct ? "#166534" : "#991B1B",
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
              Đánh dấu hoàn thành bài học
            </button>
          )}
        </div>
      </div>
    );
  }

  if (activePath) {
    return (
      <div>
        <SubpageHeader
          title={activePath.path.title}
          onBack={() => {
            setActivePath(null);
            onSubHeaderChange?.(null);
          }}
        />
        <div className="gs-px" style={{ paddingTop: 14 }}>
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          <div className="gs-hero-card">
            <span className="gs-hero-chip">LỘ TRÌNH HỌC</span>
            <h2>{activePath.path.title}</h2>
            <p>{activePath.path.description}</p>
          </div>
          {activePath.lessons.length === 0 ? (
            <div className="gs-card">Chưa có bài học trong lộ trình này.</div>
          ) : (
            activePath.lessons.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="gs-article-card"
                style={{ marginBottom: 10 }}
                disabled={busy}
                onClick={() => openLesson(item.id)}
              >
                <div className="gs-article-thumb" style={{ background: "#EDE9FE", width: 52, height: 52 }}>
                  <strong style={{ fontSize: 16, color: "#6C5CE7" }}>{idx + 1}</strong>
                </div>
                <div className="gs-article-info">
                  <h3 className="gs-article-title">{item.title}</h3>
                  <p className="gs-article-desc">{item.description || "Bấm để vào bài học"}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="gs-px">
      <div className="gs-hero-card">
        <span className="gs-hero-chip">LỘ TRÌNH HỌC TẬP</span>
        <h2>Khám phá lộ trình của bạn</h2>
        <p>Chọn lộ trình phù hợp mục tiêu giao tiếp, từ vựng và ngữ pháp hàng ngày.</p>
      </div>

      {error && (
        <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>
          <span>{error}</span>
          <button type="button" className="gs-chip" onClick={loadPaths}>Thử lại</button>
        </div>
      )}

      {busy && !paths && <div className="gs-card">Đang tải danh sách lộ trình…</div>}

      {Array.isArray(paths) && paths.length === 0 && (
        <div className="gs-card">Hiện chưa có lộ trình nào được xuất bản.</div>
      )}

      {Array.isArray(paths) &&
        paths.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="gs-article-card"
            style={{ marginBottom: 10 }}
            disabled={busy}
            onClick={() => openPath(item.id)}
          >
            <div className="gs-article-thumb" style={{ background: idx % 2 === 0 ? "#EDE9FE" : "#DCFCE7", width: 56, height: 56 }}>
              <strong style={{ fontSize: 18, color: idx % 2 === 0 ? "#6C5CE7" : "#15803D" }}>
                {String(idx + 1).padStart(2, "0")}
              </strong>
            </div>
            <div className="gs-article-info">
              <h3 className="gs-article-title">{item.title}</h3>
              <p className="gs-article-desc">{item.description}</p>
            </div>
          </button>
        ))}
    </div>
  );
}
