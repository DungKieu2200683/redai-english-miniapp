import React from "react";
import { IconBack, IconBrandSpark } from "./Icons";

export function MainHeader({ langLabel = "VI", onToggleLang }) {
  return (
    <header className="gs-header">
      <div className="gs-brand">
        <div className="gs-brand-logo">
          <IconBrandSpark />
        </div>
        <div className="gs-brand-name">
          RedAI <span>English</span>
        </div>
      </div>
      <button type="button" className="gs-lang-pill" onClick={onToggleLang} aria-label="Ngôn ngữ hiển thị">
        <span aria-hidden="true">VN</span>
        <span>{langLabel}</span>
      </button>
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
