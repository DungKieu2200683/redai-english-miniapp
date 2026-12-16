import React from "react";
import { IconCompass, IconHeadphones, IconHome, IconUser } from "./Icons";

const TABS = [
  { id: "home", label: "Trang chủ", Icon: IconHome },
  { id: "explore", label: "Lộ trình", Icon: IconCompass },
  { id: "practice", label: "Luyện tập", Icon: IconHeadphones },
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
            <span className="gs-nav-icon-pill">
              <Icon />
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
