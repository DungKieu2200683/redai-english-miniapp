import React, { useState } from "react";
import { MainHeader } from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import LegalPolicyModal from "./components/LegalPolicyModal";
import LoginModal from "./components/LoginModal";
import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import PracticePage from "./pages/PracticePage";
import AccountPage from "./pages/AccountPage";
import { clearSession, loadSavedSession, saveSession } from "./services/storageService";

export default function MainApp() {
  const initial = loadSavedSession();
  const [activeTab, setActiveTab] = useState("home");
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [notice, setNotice] = useState("");
  const [subHeaderTitle, setSubHeaderTitle] = useState(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [loginModal, setLoginModal] = useState({ open: false, reason: "" });

  function switchTab(nextTab) {
    setActiveTab(nextTab);
    setSubHeaderTitle(null);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openLoginModal(reason = "") {
    setLoginModal({ open: true, reason });
  }

  function handleLoginSuccess(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    saveSession(nextToken, nextUser);
    setNotice("Đăng nhập thành công!");
  }

  function handleLogout() {
    setToken("");
    setUser(null);
    clearSession();
    setNotice("Đã chuyển về chế độ Khách vãng lai.");
    setSubHeaderTitle(null);
  }

  return (
    <div className="gs-shell">
      {!subHeaderTitle && (
        <MainHeader
          isLoggedIn={Boolean(token)}
          onOpenLogin={() => openLoginModal("Đăng nhập để đồng bộ lộ trình và thẻ từ vựng SRS.")}
        />
      )}

      <main className="gs-main">
        {notice && !subHeaderTitle && (
          <div role="status" className="gs-alert-notice">
            {notice}
          </div>
        )}

        {activeTab === "home" && (
          <HomePage
            onGoExplore={() => switchTab("explore")}
            onSubHeaderChange={setSubHeaderTitle}
          />
        )}

        {activeTab === "explore" && (
          <ExplorePage
            token={token}
            onPromptLogin={openLoginModal}
            onNotice={setNotice}
            onSubHeaderChange={setSubHeaderTitle}
          />
        )}

        {activeTab === "practice" && (
          <PracticePage
            token={token}
            onPromptLogin={openLoginModal}
            onGoExplore={() => switchTab("explore")}
          />
        )}

        {activeTab === "account" && (
          <AccountPage
            token={token}
            user={user}
            onPromptLogin={openLoginModal}
            onLogout={handleLogout}
            onOpenPolicy={() => setPolicyOpen(true)}
            onSubHeaderChange={setSubHeaderTitle}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChange={switchTab} disabled={false} />

      <LoginModal
        open={loginModal.open}
        reason={loginModal.reason}
        onClose={() => setLoginModal({ open: false, reason: "" })}
        onLoginSuccess={handleLoginSuccess}
        onOpenPolicy={() => setPolicyOpen(true)}
      />

      <LegalPolicyModal open={policyOpen} onClose={() => setPolicyOpen(false)} />
    </div>
  );
}
