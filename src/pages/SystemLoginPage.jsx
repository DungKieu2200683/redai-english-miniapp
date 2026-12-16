import React, { useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { SubpageHeader } from "../components/AppHeader";
import { IconEye, IconLock, IconMail } from "../components/Icons";
import redaiLogo from "../assets/redai-logo.jpg";

/**
 * Luồng 2: Trang Đăng nhập hệ thống riêng biệt (Subpage có nút [←] quay lại)
 */
export default function SystemLoginPage({ onBack, onLoginSuccess, onOpenPolicy }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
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
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <SubpageHeader title="Đăng nhập hệ thống" onBack={onBack} />
      <div className="gs-px">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <img src={redaiLogo} alt="RedAI English" className="gs-brand-img" style={{ width: 44, height: 44 }} />
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Tài khoản RedAI English</h2>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#667085" }}>
              Nhập thông tin tài khoản hệ thống để đồng bộ bài học.
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="gs-alert-error" style={{ margin: "0 0 14px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="gs-card">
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

          <button type="submit" className="gs-btn-primary" disabled={busy} style={{ marginTop: 6 }}>
            {busy ? "Đang xác thực…" : "Đăng nhập"}
          </button>
        </form>

        <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: 12.5, color: "#667085" }}>
          Bằng việc đăng nhập, bạn đồng ý với{" "}
          <button
            type="button"
            onClick={onOpenPolicy}
            style={{ color: "#FF3B30", fontWeight: 700, textDecoration: "underline", fontSize: 12.5 }}
          >
            Điều khoản & Chính sách bảo mật
          </button>
        </p>
      </div>
    </div>
  );
}
