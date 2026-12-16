import React, { useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { IconEye, IconLock, IconMail, IconShield } from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";
import Admin from "../components/Admin";

export default function AccountPage({
  token,
  user,
  onLoginSuccess,
  onLogout,
  onOpenPolicy,
  onSubHeaderChange,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [subView, setSubView] = useState(null); // 'progress' | 'admin'
  const [progress, setProgress] = useState(null);

  async function handleLogin(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const loginData = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { identifier: identifier.trim(), password },
      });
      if (typeof loginData.token !== "string" || !loginData.token) throw new Error("INVALID");
      const me = await apiRequest("/api/auth/me", { token: loginData.token, auth: true });
      if (!me || typeof me !== "object" || Array.isArray(me)) throw new Error("INVALID");
      setPassword("");
      onLoginSuccess(loginData.token, me);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function openProgress() {
    setSubView("progress");
    onSubHeaderChange?.("Tiến độ học tập");
    if (progress !== null) return;
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest("/api/v1/me/progress", { token, auth: true });
      if (!Array.isArray(data.completedLessons)) throw new Error("INVALID");
      setProgress(data.completedLessons);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  if (subView === "admin" && user?.role === "admin") {
    return (
      <Admin
        token={token}
        onBack={() => {
          setSubView(null);
          onSubHeaderChange?.(null);
        }}
      />
    );
  }

  if (subView === "progress") {
    return (
      <div>
        <SubpageHeader
          title="Tiến độ học tập"
          onBack={() => {
            setSubView(null);
            onSubHeaderChange?.(null);
          }}
        />
        <div className="gs-px" style={{ paddingTop: 14 }}>
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          <div className="gs-hero-card">
            <span className="gs-hero-chip">THÀNH TÍCH CỦA BẠN</span>
            <h2>Đã hoàn thành {progress ? progress.length : 0} bài học</h2>
            <p>Mỗi bài học hoàn thành giúp bạn tiến gần hơn tới mục tiêu giao tiếp tự tin.</p>
          </div>
          {busy && !progress && <div className="gs-card">Đang tải tiến độ…</div>}
          {progress && progress.length === 0 && (
            <div className="gs-card">Bạn chưa hoàn thành bài học nào. Hãy bắt đầu bài đầu tiên trong mục Lộ trình nhé!</div>
          )}
          {progress &&
            progress.map((item, idx) => (
              <div className="gs-card" key={item.lessonId || idx}>
                <strong>Bài học #{idx + 1} đã hoàn thành</strong>
                {item.completedAt && (
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#646A82" }}>
                    Cập nhật: {new Date(item.completedAt).toLocaleDateString("vi-VN")}
                  </p>
                )}
              </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="gs-px">
      <div className="gs-hero-card">
        <span className="gs-hero-chip">CÁ NHÂN</span>
        <h2>{token ? (user?.name || user?.email || "Học viên RedAI") : "Hành trình học của bạn"}</h2>
        <p>
          {token
            ? `Tài khoản đang hoạt động${user?.role === "admin" ? " · Quản trị viên" : ""}`
            : "Đăng nhập để lưu tiến độ bài học, thẻ SRS và đồng bộ trên mọi thiết bị."}
        </p>
      </div>

      {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}

      {token ? (
        <>
          <div className="gs-card">
            <button type="button" className="gs-btn-soft" style={{ marginBottom: 10 }} onClick={openProgress}>
              Xem tiến độ học tập
            </button>
            {user?.role === "admin" && (
              <button
                type="button"
                className="gs-btn-primary"
                style={{ marginBottom: 10 }}
                onClick={() => {
                  setSubView("admin");
                  onSubHeaderChange?.("Quản trị nội dung");
                }}
              >
                Quản trị nội dung học
              </button>
            )}
            <button type="button" className="gs-btn-outline" onClick={onLogout}>
              Đăng xuất tài khoản
            </button>
          </div>
        </>
      ) : (
        <section className="gs-card">
          <h3 style={{ margin: "0 0 12px", fontSize: 16.5 }}>Đăng nhập tài khoản</h3>
          <form onSubmit={handleLogin}>
            <label className="gs-field">
              <span className="gs-label">Email hoặc tên đăng nhập</span>
              <div className="gs-input-wrap">
                <IconMail />
                <input
                  type="text"
                  autoComplete="username"
                  placeholder="Nhập email hoặc tên đăng nhập"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            </label>
            <label className="gs-field">
              <span className="gs-label">Mật khẩu</span>
              <div className="gs-input-wrap">
                <IconLock />
                <input
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Hiện hoặc ẩn mật khẩu"
                  style={{ color: "#646A82", display: "flex" }}
                >
                  <IconEye />
                </button>
              </div>
            </label>
            <button type="submit" className="gs-btn-primary" disabled={busy}>
              {busy ? "Đang đăng nhập…" : "Đăng nhập"}
            </button>
          </form>
        </section>
      )}

      <div className="gs-card">
        <button
          type="button"
          className="gs-btn-outline"
          onClick={onOpenPolicy}
          style={{ justifyContent: "space-between", padding: "0 14px" }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <IconShield /> Điều khoản & Chính sách bảo mật
          </span>
          <span>›</span>
        </button>
      </div>
    </div>
  );
}
