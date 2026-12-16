import React, { useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { linkZaloAccountFlow } from "../services/zaloAuthService";
import { IconChevronRight, IconShield, IconUser } from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";
import Admin from "../components/Admin";

export default function AccountPage({
  token,
  user,
  onZaloLinked,
  onOpenSystemLogin,
  onPromptLogin,
  onLogout,
  onOpenPolicy,
  onSubHeaderChange,
}) {
  const [subView, setSubView] = useState(null);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleDirectLinkZalo() {
    setBusy(true);
    setError("");
    try {
      const res = await linkZaloAccountFlow();
      onZaloLinked(res);
    } catch (err) {
      if (err?.message === "ZALO_PERMISSION_DENIED") {
        setError("Bạn đã từ chối cấp quyền Zalo. Bạn có thể bấm lại hoặc chọn Đăng nhập hệ thống.");
      } else if (err?.message === "ZALO_ENV_ONLY") {
        setError("Vui lòng mở ứng dụng trên Zalo để liên kết tài khoản Zalo.");
      } else {
        setError("Chưa thể liên kết Zalo lúc này. Vui lòng dùng Đăng nhập hệ thống.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function openProgress() {
    if (!token) {
      onPromptLogin("Đăng nhập để xem tiến độ học tập và các bài đã hoàn thành.");
      return;
    }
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
        <div className="gs-px">
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          <div className="gs-card">
            <h2 style={{ margin: "0 0 4px", fontSize: 17 }}>
              Đã hoàn thành {progress ? progress.length : 0} bài học
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: "#667085" }}>
              Tiếp tục duy trì mỗi ngày để cải thiện phản xạ tiếng Anh.
            </p>
          </div>
          {busy && !progress && <div className="gs-card">Đang tải tiến độ…</div>}
          {progress && progress.length > 0 && (
            <div className="gs-list-group" style={{ margin: 0 }}>
              {progress.map((item, idx) => (
                <div className="gs-list-row" key={item.lessonId || idx}>
                  <div className="gs-row-icon">{idx + 1}</div>
                  <div className="gs-row-body">
                    <div className="gs-row-title">Bài học #{idx + 1} đã hoàn thành</div>
                    {item.completedAt && (
                      <p className="gs-row-desc">
                        {new Date(item.completedAt).toLocaleDateString("vi-VN")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(token || user?.zaloLinked);

  return (
    <div>
      {error && <div className="gs-alert-error">{error}</div>}

      {/* Khối hồ sơ tối giản: Khách vãng lai + 2 nút độc lập rõ ràng */}
      <div className="gs-px" style={{ marginBottom: 14 }}>
        <div className="gs-card" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt=""
                referrerPolicy="no-referrer"
                style={{ width: 48, height: 48, borderRadius: 14, objectFit: "cover", flexShrink: 0 }}
              />
            ) : (
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: isAuthenticated ? "#FF3B30" : "#F2F4F7",
                  color: isAuthenticated ? "#FFFFFF" : "#667085",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <IconUser />
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong style={{ fontSize: 16, display: "block" }}>
                {isAuthenticated ? (user?.name || user?.email || "Học viên RedAI") : "Khách vãng lai"}
              </strong>
              <span style={{ fontSize: 12.5, color: "#667085" }}>
                {token
                  ? user?.role === "admin"
                    ? "Quản trị viên hệ thống"
                    : "Đã đăng nhập hệ thống"
                  : user?.zaloLinked
                  ? "Đã liên kết tài khoản Zalo"
                  : "Chế độ khách · Chưa liên kết tài khoản"}
              </span>
            </div>
          </div>

          {!isAuthenticated && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              <button
                type="button"
                className="gs-btn-zalo"
                disabled={busy}
                onClick={handleDirectLinkZalo}
              >
                {busy ? "Đang mở xác thực Zalo…" : "Liên kết tài khoản Zalo"}
              </button>
              <button
                type="button"
                className="gs-btn-primary"
                disabled={busy}
                onClick={onOpenSystemLogin}
              >
                Đăng nhập hệ thống
              </button>
            </div>
          )}

          {!token && user?.zaloLinked && (
            <button
              type="button"
              className="gs-btn-primary"
              style={{ marginTop: 14 }}
              onClick={onOpenSystemLogin}
            >
              Đăng nhập hệ thống
            </button>
          )}
        </div>
      </div>

      {/* Menu tối giản 1 khối duy nhất */}
      <div className="gs-list-group">
        <button type="button" className="gs-list-row" onClick={openProgress}>
          <div className="gs-row-body">
            <div className="gs-row-title">Tiến độ học tập</div>
            <p className="gs-row-desc">Các bài học đã hoàn thành</p>
          </div>
          <IconChevronRight />
        </button>

        {token && user?.role === "admin" && (
          <button
            type="button"
            className="gs-list-row"
            onClick={() => {
              setSubView("admin");
              onSubHeaderChange?.("Quản trị nội dung");
            }}
          >
            <div className="gs-row-body">
              <div className="gs-row-title">Quản trị nội dung</div>
              <p className="gs-row-desc">Quản lý lộ trình, từ vựng và bài tập</p>
            </div>
            <IconChevronRight />
          </button>
        )}

        <button type="button" className="gs-list-row" onClick={onOpenPolicy}>
          <div className="gs-row-body">
            <div className="gs-row-title" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <IconShield /> Điều khoản & Chính sách bảo mật
            </div>
          </div>
          <IconChevronRight />
        </button>

        {isAuthenticated && (
          <button type="button" className="gs-list-row" onClick={onLogout}>
            <div className="gs-row-body">
              <div className="gs-row-title" style={{ color: "#D92D20" }}>Đăng xuất</div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
