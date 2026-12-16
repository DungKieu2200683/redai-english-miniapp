import React from "react";
import { SubpageHeader } from "./AppHeader";

export default function LegalPolicyModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Điều khoản sử dụng và Chính sách bảo mật"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "#F5F6FB",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      <SubpageHeader title="Điều khoản & Bảo mật" onBack={onClose} />
      <div className="gs-px" style={{ paddingTop: 16, paddingBottom: 32 }}>
        <div className="gs-card">
          <h2 style={{ margin: "0 0 8px", fontSize: 16 }}>1. Giới thiệu RedAI English</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "#646A82" }}>
            RedAI English là ứng dụng học tiếng Anh trực tuyến giúp người học luyện từ vựng,
            ngữ pháp, bài tập trắc nghiệm và ôn tập theo phương pháp lặp lại ngắt quãng (SRS).
          </p>
        </div>
        <div className="gs-card">
          <h2 style={{ margin: "0 0 8px", fontSize: 16 }}>2. Chính sách bảo mật dữ liệu</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "#646A82" }}>
            Chúng tôi chỉ lưu trữ thông tin tài khoản và tiến độ học tập phục vụ mục đích đồng bộ
            bài học của bạn. RedAI English cam kết không chia sẻ dữ liệu cá nhân cho bên thứ ba
            khi chưa có sự đồng ý của người dùng.
          </p>
        </div>
        <div className="gs-card">
          <h2 style={{ margin: "0 0 8px", fontSize: 16 }}>3. Quyền của người dùng</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "#646A82" }}>
            Bạn có quyền đăng xuất, ngừng sử dụng hoặc yêu cầu xóa dữ liệu học tập bất cứ lúc nào
            thông qua mục Cá nhân trong ứng dụng.
          </p>
        </div>
        <button type="button" className="gs-btn-primary" onClick={onClose}>
          Đã hiểu và quay lại
        </button>
      </div>
    </div>
  );
}
