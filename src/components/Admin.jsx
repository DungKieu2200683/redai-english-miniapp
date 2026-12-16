import React, { useEffect, useState } from "react";
import { apiRequest, createUuidHex, friendlyError } from "../services/apiClient";
import { SubpageHeader } from "./AppHeader";

const LABELS = {
  id: "Mã",
  title: "Tiêu đề",
  description: "Mô tả",
  word: "Từ vựng",
  phonetic: "Phiên âm",
  meaning: "Nghĩa",
  explanation: "Giải thích",
  exampleEn: "Ví dụ tiếng Anh",
  exampleVi: "Ví dụ tiếng Việt",
  position: "Thứ tự",
  type: "Dạng bài",
  prompt: "Câu hỏi",
  options: "Lựa chọn (mỗi dòng 1 lựa chọn)",
  answer: "Đáp án",
};

const FIELDS = {
  paths: ["id", "title", "description", "position"],
  lessons: ["id", "title", "description", "position"],
  vocabulary: ["id", "word", "phonetic", "meaning", "exampleEn", "exampleVi", "position"],
  grammar: ["id", "title", "explanation", "exampleEn", "exampleVi", "position"],
  exercises: ["id", "type", "prompt", "options", "answer", "explanation", "position"],
};

const NAMES = {
  paths: "lộ trình",
  lessons: "bài học",
  vocabulary: "từ vựng",
  grammar: "ngữ pháp",
  exercises: "bài tập",
};

export default function Admin({ token, onBack }) {
  const [paths, setPaths] = useState([]);
  const [path, setPath] = useState(null);
  const [detail, setDetail] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function run(fn) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function loadPaths() {
    const d = await apiRequest("/api/v1/paths", { token, auth: true });
    if (!Array.isArray(d.paths)) throw new Error("INVALID");
    setPaths(d.paths);
  }

  async function loadPath(id) {
    const d = await apiRequest("/api/v1/paths/" + encodeURIComponent(id), { token, auth: true });
    if (!d.path || !Array.isArray(d.lessons)) throw new Error("INVALID");
    setPath(d);
    setDetail(null);
    setExercises([]);
  }

  async function loadLesson(id) {
    const [d, e] = await Promise.all([
      apiRequest("/api/v1/lessons/" + encodeURIComponent(id), { token, auth: true }),
      apiRequest("/api/v1/lessons/" + encodeURIComponent(id) + "/exercises", { token, auth: true }),
    ]);
    setDetail(d);
    setExercises(e.exercises || []);
  }

  useEffect(() => {
    run(loadPaths);
  }, [token]);

  function openEdit(kind, row) {
    const value = row
      ? Object.fromEntries(FIELDS[kind].map((k) => [k, row[k] ?? ""]))
      : Object.fromEntries(
          FIELDS[kind].map((k) => [k, k === "id" ? createUuidHex() : k === "position" ? "0" : k === "type" ? "choice" : ""])
        );
    setConfirmSave(false);
    setForm({ kind, value, editing: !!row });
  }

  async function executeSave() {
    const { kind, value } = form;
    const pos = Number(value.position);
    if (!Number.isInteger(pos) || pos < 0 || pos > 1000000) {
      setError("Thứ tự phải là số nguyên từ 0 đến 1.000.000.");
      return;
    }
    const body = { ...value, position: pos };
    if (kind === "lessons") body.pathId = path.path.id;
    if (["vocabulary", "grammar", "exercises"].includes(kind)) body.lessonId = detail.lesson.id;
    if (kind === "exercises") {
      body.options = value.options ? String(value.options).split("\n").map((s) => s.trim()).filter(Boolean) : [];
    }
    await run(async () => {
      await apiRequest("/api/v1/admin/" + kind, { method: "POST", token, auth: true, body });
      setForm(null);
      setConfirmSave(false);
      if (detail) await loadLesson(detail.lesson.id);
      else if (path) await loadPath(path.path.id);
      await loadPaths();
      setNotice("Đã lưu nội dung thành công.");
    });
  }

  const renderList = (kind, rows, onOpen) => (
    <section className="gs-card">
      <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>Danh sách {NAMES[kind]}</h3>
      {rows.length === 0 && <p style={{ fontSize: 13.5, color: "#646A82" }}>Chưa có nội dung.</p>}
      {rows.map((row) => (
        <div key={row.id} style={{ padding: "10px 0", borderBottom: "1px solid #ECEEF5" }}>
          <strong style={{ display: "block", fontSize: 14.5 }}>{row.title || row.word || row.prompt}</strong>
          <div className="gs-pill-row">
            {onOpen && (
              <button type="button" className="gs-chip purple" onClick={() => run(() => onOpen(row.id))}>
                Mở chi tiết
              </button>
            )}
            {kind !== "exercises" && (
              <button type="button" className="gs-chip" onClick={() => openEdit(kind, row)}>
                Chỉnh sửa
              </button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className="gs-btn-soft" style={{ marginTop: 12 }} onClick={() => openEdit(kind, null)}>
        + Thêm {NAMES[kind]}
      </button>
    </section>
  );

  return (
    <div>
      <SubpageHeader title="Quản trị nội dung" onBack={onBack} />
      <div className="gs-px" style={{ paddingTop: 14 }}>
        {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
        {notice && <div className="gs-alert-notice" style={{ margin: "0 0 12px" }}>{notice}</div>}
        {form ? (
          <section className="gs-card">
            <h3 style={{ margin: "0 0 12px" }}>{form.editing ? "Chỉnh sửa" : "Thêm"} {NAMES[form.kind]}</h3>
            {FIELDS[form.kind].map((k) => (
              <label className="gs-field" key={k}>
                <span className="gs-label">{LABELS[k]}</span>
                {k === "type" ? (
                  <select
                    className="gs-select"
                    value={form.value[k]}
                    onChange={(e) => setForm({ ...form, value: { ...form.value, [k]: e.target.value } })}
                  >
                    <option value="choice">Trắc nghiệm</option>
                    <option value="translate">Dịch</option>
                    <option value="fill">Điền từ</option>
                    <option value="order">Sắp xếp</option>
                  </select>
                ) : ["description", "meaning", "explanation", "exampleEn", "exampleVi", "options", "prompt"].includes(k) ? (
                  <textarea
                    className="gs-textarea"
                    rows={3}
                    value={form.value[k]}
                    onChange={(e) => setForm({ ...form, value: { ...form.value, [k]: e.target.value } })}
                  />
                ) : (
                  <div className="gs-input-wrap">
                    <input
                      type={k === "position" ? "number" : "text"}
                      readOnly={k === "id"}
                      value={form.value[k]}
                      onChange={(e) => setForm({ ...form, value: { ...form.value, [k]: e.target.value } })}
                    />
                  </div>
                )}
              </label>
            ))}
            {!confirmSave ? (
              <button type="button" className="gs-btn-primary" disabled={busy} onClick={() => setConfirmSave(true)}>
                Lưu nội dung
              </button>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <button type="button" className="gs-btn-primary" disabled={busy} onClick={executeSave}>
                  Xác nhận lưu
                </button>
                <button type="button" className="gs-btn-outline" onClick={() => setConfirmSave(false)}>
                  Xem lại
                </button>
              </div>
            )}
            <button type="button" className="gs-btn-outline" style={{ marginTop: 8 }} onClick={() => setForm(null)}>
              Hủy
            </button>
          </section>
        ) : detail ? (
          <>
            <button type="button" className="gs-chip purple" style={{ marginBottom: 10 }} onClick={() => run(() => loadPath(path.path.id))}>
              ← {path.path.title}
            </button>
            {renderList("vocabulary", detail.vocabulary)}
            {renderList("grammar", detail.grammar)}
            {renderList("exercises", exercises)}
          </>
        ) : path ? (
          <>
            <button type="button" className="gs-chip purple" style={{ marginBottom: 10 }} onClick={() => { setPath(null); run(loadPaths); }}>
              ← Tất cả lộ trình
            </button>
            {renderList("lessons", path.lessons, loadLesson)}
          </>
        ) : (
          renderList("paths", paths, loadPath)
        )}
      </div>
    </div>
  );
}
