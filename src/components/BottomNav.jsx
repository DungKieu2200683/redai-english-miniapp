import React from "react";
import { IconHeadphones, IconHome, IconUser } from "./Icons";

function IconChatLine() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function IconGameLine() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="4" />
      <path d="M6 12h4M8 10v4" />
      <circle cx="15.5" cy="11" r="1" fill="currentColor" />
      <circle cx="17.5" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}

const TABS = [
  { id: "home", label: "Trang chủ", Icon: IconHome },
  { id: "chat", label: "Trò chuyện", Icon: IconChatLine },
  { id: "listening", label: "Luyện nghe", Icon: IconHeadphones },
  { id: "games", label: "Trò chơi", Icon: IconGameLine },
  { id: "account", label: "Cá nhân", Icon: IconUser },
];

export default function BottomNav({ activeTab, onChange, disabled }) {
  return (
    <nav className="gs-bottom-nav" aria-label="Điều hướng chính">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            aria-current={isActive ? "page" : undefined}
            className={`gs-nav-item ${isActive ? "active" : ""}`}
            onClick={() => onChange(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
