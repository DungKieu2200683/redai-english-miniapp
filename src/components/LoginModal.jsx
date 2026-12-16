import React, { useState } from "react";
import { linkZaloAccountFlow } from "../services/zaloAuthService";
import redaiLogo from "../assets/redai-logo.jpg";

/**
 * Popup yêu cầu đăng nhập siêu gọn (chỉ chọn 1 trong 2 luồng):
 * 1) Liên kết tài khoản Zalo -> gọi trực tiếp popup xin quyền hệ thống Zalo
 * 2) Đăng nhập hệ thống -> chuyển sang trang SystemLoginPage riêng
 */
export default function LoginModal({
  open,
  reason,
  onClose,
  onZaloLinked,
  onOpenSystemLogin,
  onOpenPolicy,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleLinkZalo() {
    setBusy(true);
    setError("");
    try {
      const res = await linkZaloAccountFlow();
      onZaloLinked(res);
      onClose();
    } catch (err) {
      if (err?.message === "ZALO_PERMISSION_DENIED") {
        setError("Bạn đã từ chối cấp quyền Zalo. Bạn có thể thử lại hoặc chọn Đăng nhập hệ thống.");
      } else if (err?.message === "ZALO_ENV_ONLY") {
        setError("Vui lòng mở trên ứng dụng Zalo để liên kết tài khoản Zalo, hoặc chọn Đăng nhập hệ thống.");
      } else {
        setError("Không thể liên kết Zalo lúc này. Vui lòng thử lại hoặc dùng Đăng nhập hệ thống.");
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
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <img src={redaiLogo} alt="RedAI" className="gs-brand-img" />
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>Đăng nhập để tiếp tục</h2>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#667085" }}>
              {reason || "Chọn phương thức liên kết hoặc đăng nhập phù hợp."}
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="gs-alert-error" style={{ margin: "0 0 12px" }}>
            {error}
          </div>
        )}

        <button type="button" className="gs-btn-zalo" disabled={busy} onClick={handleLinkZalo}>
          {busy ? "Đang mở xác thực Zalo…" : "Liên kết tài khoản Zalo"}
        </button>

        <button
          type="button"
          className="gs-btn-primary"
          style={{ marginTop: 10 }}
          disabled={busy}
          onClick={() => {
            setError("");
            onClose();
            onOpenSystemLogin();
          }}
        >
          Đăng nhập hệ thống
        </button>

        <button
          type="button"
          className="gs-btn-outline"
          style={{ marginTop: 10 }}
          disabled={busy}
          onClick={onClose}
        >
          Để sau (Khách vãng lai)
        </button>

        <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 12, color: "#667085" }}>
          Xem{" "}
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
