import React, { useEffect, useState } from "react";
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
  onProfileUpdated,
  onStatsUpdated,
  onLogout,
  onOpenPolicy,
  onSubHeaderChange,
}) {
  const [subView, setSubView] = useState(null);
  const [progress, setProgress] = useState(null);
  const [overview, setOverview] = useState(null);
  const [editName, setEditName] = useState(user?.name || "");
  const [editPhone, setEditPhone] = useState(user?.phone || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setOverview(null);
      return;
    }
    apiRequest("/api/v1/me/overview", { token, auth: true })
      .then((res) => {
        setOverview(res);
        if (res?.stats) onStatsUpdated?.(res.stats);
      })
      .catch(() => {});
  }, [token]);

  const stats = overview?.stats || user?.stats || { xp: 0, streakDays: 1, wordsLearned: 0, gamesPlayed: 0 };
  const level = Math.floor(stats.xp / 120) + 1;
  const xpInLevel = stats.xp % 120;
  const xpPct = Math.min(100, Math.round((xpInLevel / 120) * 100));

  async function handleDirectLinkZalo() {
    setBusy(true);
    setError("");
    try {
      const res = await linkZaloAccountFlow();
      onZaloLinked(res);
    } catch (err) {
      if (err?.message === "ZALO_PERMISSION_DENIED") {
        setError("Bạn đã từ chối cấp quyền Zalo. Bạn có thể thử lại hoặc chọn Đăng nhập hệ thống.");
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
    onSubHeaderChange?.("Lịch sử học tập");
    if (progress !== null) return;
    setBusy(true);
    setError("");
    try {
      const [progData, ovData] = await Promise.all([
        apiRequest("/api/v1/me/progress", { token, auth: true }),
        apiRequest("/api/v1/me/overview", { token, auth: true }).catch(() => null),
      ]);
      setProgress(progData.completedLessons || []);
      if (ovData) {
        setOverview(ovData);
        if (ovData.stats) onStatsUpdated?.(ovData.stats);
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    setError("");
    setSavedMsg("");
    try {
      const res = await apiRequest("/api/auth/me", {
        method: "PATCH",
        token,
        auth: true,
        body: { name: editName.trim(), phone: editPhone.trim() },
      });
      onProfileUpdated?.({ ...user, name: res.user?.name || editName.trim(), phone: res.user?.phone || editPhone.trim() });
      setSavedMsg("Đã lưu thông tin học viên.");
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

  if (subView === "edit" && token) {
    return (
      <div>
        <SubpageHeader
          title="Thông tin liên hệ"
          onBack={() => {
            setSubView(null);
            onSubHeaderChange?.(null);
          }}
        />
        <div className="gs-px">
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          {savedMsg && <div className="gs-alert-notice" style={{ margin: "0 0 12px" }}>{savedMsg}</div>}
          <form onSubmit={handleSaveProfile}>
            <label className="gs-field">
              <span className="gs-label">Tên người dùng</span>
              <div className="gs-input-wrap">
                <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nhập họ tên" />
              </div>
            </label>
            <label className="gs-field">
              <span className="gs-label">Email</span>
              <div className="gs-input-wrap">
                <input value={user?.email || ""} readOnly placeholder="Chưa cập nhật" />
              </div>
            </label>
            <label className="gs-field">
              <span className="gs-label">Số điện thoại</span>
              <div className="gs-input-wrap">
                <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="Nhập số điện thoại" />
              </div>
            </label>
            <button type="submit" className="gs-btn-primary" disabled={busy}>
              {busy ? "Đang lưu…" : "Lưu thay đổi"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (subView === "progress") {
    return (
      <div>
        <SubpageHeader
          title="Lịch sử học tập"
          onBack={() => {
            setSubView(null);
            onSubHeaderChange?.(null);
          }}
        />
        <div className="gs-px">
          {error && <div className="gs-alert-error" style={{ margin: "0 0 12px" }}>{error}</div>}
          <div className="gs-card">
            <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>
              Đã hoàn thành {progress ? progress.length : 0} bài học
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: "#64748B" }}>
              Tổng điểm tích lũy: {stats.xp} XP · Cấp độ Lv.{level}
            </p>
          </div>
          {busy && !progress && <div className="gs-card">Đang tải tiến độ…</div>}
          {progress && progress.length > 0 && (
            <div className="gs-list-group" style={{ margin: "0 0 14px" }}>
              {progress.map((item, idx) => (
                <div className="gs-list-row" key={item.lessonId || idx}>
                  <span className="gs-row-num">0{idx + 1}</span>
                  <div className="gs-row-body">
                    <div className="gs-row-title">Bài học #{idx + 1} đã hoàn thành</div>
                    {item.completedAt && (
                      <p className="gs-row-desc">{new Date(item.completedAt).toLocaleDateString("vi-VN")}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {Array.isArray(overview?.recentSections) && overview.recentSections.length > 0 && (
            <>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "#64748B", margin: "12px 0 8px" }}>PHẦN HỌC GẦN ĐÂY</div>
              <div className="gs-list-group" style={{ margin: "0 0 14px" }}>
                {overview.recentSections.map((sec, idx) => (
                  <div className="gs-list-row" key={sec.sectionId || idx}>
                    <span className="gs-row-num">{sec.completedItems}/{sec.totalItems}</span>
                    <div className="gs-row-body">
                      <div className="gs-row-title">{sec.title}</div>
                      <p className="gs-row-desc">
                        {sec.lastStudiedAt ? new Date(sec.lastStudiedAt).toLocaleString("vi-VN") : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {Array.isArray(overview?.recentGames) && overview.recentGames.length > 0 && (
            <>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "#64748B", margin: "12px 0 8px" }}>TRÒ CHƠI GẦN ĐÂY</div>
              <div className="gs-list-group" style={{ margin: 0 }}>
                {overview.recentGames.map((g, idx) => (
                  <div className="gs-list-row" key={g.id || idx}>
                    <span className="gs-row-num">+{g.xpEarned}</span>
                    <div className="gs-row-body">
                      <div className="gs-row-title">{g.gameId} · {g.score}/{g.totalQuestions} câu đúng</div>
                      <p className="gs-row-desc">
                        {g.createdAt ? new Date(g.createdAt).toLocaleString("vi-VN") : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(token || user?.zaloLinked);

  return (
    <div>
      {error && <div className="gs-alert-error">{error}</div>}

      {/* Apple Account style profile header */}
      <div className="gs-px" style={{ paddingBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt=""
              referrerPolicy="no-referrer"
              style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
            />
          ) : (
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: isAuthenticated ? "#FF3B30" : "#ECEEF2",
                color: isAuthenticated ? "#FFFFFF" : "#64748B",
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
            <strong style={{ fontSize: 19, fontWeight: 800, letterSpacing: -0.3, display: "block" }}>
              {isAuthenticated ? (user?.name || user?.email || "Học viên RedAI") : "Khách vãng lai"}
            </strong>
            <span style={{ fontSize: 13, color: "#64748B" }}>
              {isAuthenticated ? `Cấp độ Lv.${level} · ${stats.xp} XP` : "Chế độ khách · Chưa liên kết tài khoản"}
            </span>
          </div>
        </div>

        {isAuthenticated && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748B", marginBottom: 6 }}>
              <span>Tiến độ lên Lv.{level + 1}</span>
              <strong style={{ color: "#0F172A" }}>{xpInLevel} / 120 XP</strong>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: "#ECEEF2", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${xpPct}%`, background: "#FF3B30", borderRadius: 999 }} />
            </div>
            <div className="gs-stat-strip">
              <div className="gs-stat-cell">
                <span className="gs-stat-val">{stats.streakDays}</span>
                <span className="gs-stat-lbl">Streak</span>
              </div>
              <div className="gs-stat-cell">
                <span className="gs-stat-val">{stats.gamesPlayed}</span>
                <span className="gs-stat-lbl">Trò chơi</span>
              </div>
              <div className="gs-stat-cell">
                <span className="gs-stat-val">{stats.wordsLearned}</span>
                <span className="gs-stat-lbl">Từ học</span>
              </div>
              <div className="gs-stat-cell">
                <span className="gs-stat-val" style={{ color: "#FF3B30" }}>{stats.xp}</span>
                <span className="gs-stat-lbl">XP</span>
              </div>
            </div>
          </div>
        )}

        {!isAuthenticated && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
            <button type="button" className="gs-btn-zalo" disabled={busy} onClick={handleDirectLinkZalo}>
              {busy ? "Đang mở xác thực Zalo…" : "Liên kết tài khoản Zalo"}
            </button>
            <button type="button" className="gs-btn-primary" disabled={busy} onClick={onOpenSystemLogin}>
              Đăng nhập hệ thống
            </button>
          </div>
        )}

        {!token && user?.zaloLinked && (
          <button type="button" className="gs-btn-primary" style={{ marginTop: 16 }} onClick={onOpenSystemLogin}>
            Đăng nhập hệ thống
          </button>
        )}
      </div>

      {/* Menu tối giản */}
      <div className="gs-list-group">
        {token && (
          <button
            type="button"
            className="gs-list-row"
            onClick={() => {
              setEditName(user?.name || "");
              setEditPhone(user?.phone || "");
              setSavedMsg("");
              setSubView("edit");
              onSubHeaderChange?.("Thông tin liên hệ");
            }}
          >
            <div className="gs-row-body">
              <div className="gs-row-title">Thông tin liên hệ</div>
              <p className="gs-row-desc">Cập nhật tên hiển thị và số điện thoại</p>
            </div>
            <IconChevronRight />
          </button>
        )}

        <button type="button" className="gs-list-row" onClick={openProgress}>
          <div className="gs-row-body">
            <div className="gs-row-title">Lịch sử học tập</div>
            <p className="gs-row-desc">Xem quá trình tiến bộ và bài đã hoàn thành</p>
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
