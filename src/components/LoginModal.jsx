import React, { useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { loginWithZaloFlow } from "../services/zaloAuthService";
import { IconEye, IconLock, IconMail } from "./Icons";
import redaiLogo from "../assets/redai-logo.jpg";

export default function LoginModal({ open, reason, onClose, onLoginSuccess, onOpenPolicy }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleAccountLogin(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { identifier: identifier.trim(), password },
      });
      if (typeof res.token !== "string" || !res.token) throw new Error("INVALID");
      const me = await apiRequest("/api/auth/me", { token: res.token, auth: true });
      setPassword("");
      onLoginSuccess(res.token, me);
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleZaloLogin() {
    setBusy(true);
    setError("");
    try {
      const { token, user } = await loginWithZaloFlow();
      onLoginSuccess(token, user);
      onClose();
    } catch (err) {
      if (err?.message === "ZALO_ENV_ONLY") {
        setError("Vui lòng mở ứng dụng trên Zalo để dùng Đăng nhập bằng Zalo, hoặc đăng nhập bằng tài khoản bên dưới.");
      } else {
        setError("Đăng nhập Zalo đang được đồng bộ với máy chủ. Vui lòng dùng tài khoản bên dưới để tiếp tục ngay.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="gs-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Yêu cầu đăng nhập"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="gs-modal-sheet">
        <div className="gs-sheet-handle" />
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <img src={redaiLogo} alt="RedAI" className="gs-brand-img" />
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Đăng nhập RedAI English</h2>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#667085" }}>
              {reason || "Đăng nhập để lưu tiến độ học và mở khóa lộ trình cá nhân."}
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="gs-alert-error" style={{ margin: "10px 0 12px" }}>
            {error}
          </div>
        )}

        {/* Luồng 1: Đăng nhập nhanh bằng Zalo */}
        <button type="button" className="gs-btn-zalo" disabled={busy} onClick={handleZaloLogin}>
          Đăng nhập nhanh bằng Zalo
        </button>

        <div className="gs-divider">hoặc đăng nhập bằng tài khoản</div>

        {/* Luồng 2: Đăng nhập Tài khoản / Email & Mật khẩu */}
        <form onSubmit={handleAccountLogin}>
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
                style={{ color: "#667085", display: "flex" }}
              >
                <IconEye />
              </button>
            </div>
          </label>
          <button type="submit" className="gs-btn-primary" disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập bằng tài khoản"}
          </button>
        </form>

        <button
          type="button"
          className="gs-btn-outline"
          style={{ marginTop: 10 }}
          disabled={busy}
          onClick={onClose}
        >
          Để sau (Dùng với Khách vãng lai)
        </button>

        <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 12, color: "#667085" }}>
          Bằng việc đăng nhập, bạn đồng ý với{" "}
          <button
            type="button"
            onClick={onOpenPolicy}
            style={{ color: "#FF3B30", fontWeight: 700, textDecoration: "underline", fontSize: 12 }}
          >
            Điều khoản & Chính sách bảo mật
          </button>
        </p>
      </div>
    </div>
  );
}
