import React, { useState } from "react";
import { apiRequest, friendlyError } from "../services/apiClient";
import { IconChevronRight, IconShield, IconUser } from "../components/Icons";
import { SubpageHeader } from "../components/AppHeader";
import Admin from "../components/Admin";

export default function AccountPage({
  token,
  user,
  onPromptLogin,
  onLogout,
  onOpenPolicy,
  onSubHeaderChange,
}) {
  const [subView, setSubView] = useState(null);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
            <span className="gs-chip brand">THÀNH TÍCH</span>
            <h2 style={{ margin: "8px 0 4px", fontSize: 18 }}>
              Đã hoàn thành {progress ? progress.length : 0} bài học
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: "#667085" }}>
              Tiếp tục duy trì mỗi ngày để cải thiện phản xạ tiếng Anh.
            </p>
          </div>
          {busy && !progress && <div className="gs-card">Đang tải tiến độ…</div>}
          {progress && progress.length === 0 && (
            <div className="gs-card">Bạn chưa hoàn thành bài học nào.</div>
          )}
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

  return (
    <div>
      {/* Hồ sơ chuẩn duyệt Zalo: Chưa đăng nhập hiển thị Khách vãng lai */}
      <div className="gs-px" style={{ marginBottom: 14 }}>
        <div className="gs-card" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                background: token ? "#FF3B30" : "#F2F4F7",
                color: token ? "#FFFFFF" : "#667085",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <IconUser />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 16.5 }}>
                  {token ? (user?.name || user?.email || "Học viên RedAI") : "Khách vãng lai"}
                </strong>
                <span className={`gs-chip ${token ? "brand" : ""}`}>
                  {token ? (user?.role === "admin" ? "Quản trị viên" : "Thành viên") : "Chưa đăng nhập"}
                </span>
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#667085" }}>
                {token
                  ? "Tài khoản đã đồng bộ tiến độ học tập."
                  : "Bạn đang trải nghiệm chế độ Khách vãng lai. Đăng nhập để lưu tiến độ học."}
              </p>
            </div>
          </div>

          {!token && (
            <button
              type="button"
              className="gs-btn-primary"
              style={{ marginTop: 14 }}
              onClick={() => onPromptLogin("Chọn Đăng nhập nhanh bằng Zalo hoặc Tài khoản RedAI.")}
            >
              Đăng nhập / Liên kết tài khoản
            </button>
          )}
        </div>
      </div>

      {/* Menu phẳng 1 khối duy nhất (Settings List chuẩn Apple/Zalo) */}
      <div className="gs-list-group">
        <button type="button" className="gs-list-row" onClick={openProgress}>
          <div className="gs-row-body">
            <div className="gs-row-title">Tiến độ học tập</div>
            <p className="gs-row-desc">Xem danh sách bài học đã hoàn thành</p>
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
              <p className="gs-row-desc">Thêm và chỉnh sửa lộ trình, từ vựng, bài tập</p>
            </div>
            <IconChevronRight />
          </button>
        )}

        <button type="button" className="gs-list-row" onClick={onOpenPolicy}>
          <div className="gs-row-body">
            <div className="gs-row-title" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <IconShield /> Điều khoản & Chính sách bảo mật
            </div>
            <p className="gs-row-desc">Quy định sử dụng và bảo vệ dữ liệu cá nhân</p>
          </div>
          <IconChevronRight />
        </button>

        {token && (
          <button type="button" className="gs-list-row" onClick={onLogout}>
            <div className="gs-row-body">
              <div className="gs-row-title" style={{ color: "#D92D20" }}>Đăng xuất</div>
              <p className="gs-row-desc">Chuyển về chế độ Khách vãng lai</p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
