import React from "react";
import redaiLogo from "../assets/redai-logo.jpg";
import { IconBack } from "./Icons";

export function MainHeader({ isLoggedIn, onOpenLogin }) {
  return (
    <header className="gs-header">
      <div className="gs-brand">
        <img src={redaiLogo} alt="RedAI English" className="gs-brand-img" />
        <div className="gs-brand-text">
          <div className="gs-brand-name">
            RedAI <span>English</span>
          </div>
          <span className="gs-brand-sub">Học tiếng Anh mỗi ngày</span>
        </div>
      </div>
      {!isLoggedIn && (
        <button
          type="button"
          onClick={onOpenLogin}
          style={{
            height: 30,
            padding: "0 11px",
            borderRadius: 999,
            background: "#FFF0EF",
            color: "#FF3B30",
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          Đăng nhập
        </button>
      )}
    </header>
  );
}

export function SubpageHeader({ title, onBack }) {
  return (
    <header className="gs-sub-header">
      <button type="button" className="gs-back-btn" onClick={onBack} aria-label="Quay lại">
        <IconBack />
      </button>
      <h1 className="gs-sub-title">{title}</h1>
    </header>
  );
}
