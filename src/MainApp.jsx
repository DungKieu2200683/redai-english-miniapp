import React, { useState } from "react";
import { MainHeader } from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import LegalPolicyModal from "./components/LegalPolicyModal";
import LoginModal from "./components/LoginModal";
import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import PracticePage from "./pages/PracticePage";
import AccountPage from "./pages/AccountPage";
import SystemLoginPage from "./pages/SystemLoginPage";
import { clearSession, loadSavedSession, saveSession } from "./services/storageService";

export default function MainApp() {
  const initial = loadSavedSession();
  const [activeTab, setActiveTab] = useState("home");
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [notice, setNotice] = useState("");
  const [subHeaderTitle, setSubHeaderTitle] = useState(null);
  const [systemLoginOpen, setSystemLoginOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [loginModal, setLoginModal] = useState({ open: false, reason: "" });

  function switchTab(nextTab) {
    setActiveTab(nextTab);
    setSubHeaderTitle(null);
    setSystemLoginOpen(false);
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
    setSystemLoginOpen(false);
    setSubHeaderTitle(null);
    setNotice("Đăng nhập thành công!");
  }

  function handleZaloLinked(res) {
    if (res.token) {
      setToken(res.token);
    }
    setUser(res.user);
    saveSession(res.token || token, res.user);
    setNotice(res.profileOnly ? "Đã liên kết hồ sơ Zalo thành công!" : "Liên kết tài khoản Zalo thành công!");
  }

  function handleLogout() {
    setToken("");
    setUser(null);
    clearSession();
    setNotice("Đã chuyển về chế độ Khách vãng lai.");
    setSubHeaderTitle(null);
  }

  const hideMainHeader = Boolean(subHeaderTitle) || systemLoginOpen;

  return (
    <div className="gs-shell">
      {!hideMainHeader && <MainHeader />}

      <main className="gs-main">
        {notice && !hideMainHeader && (
          <div role="status" className="gs-alert-notice">
            {notice}
          </div>
        )}

        {systemLoginOpen ? (
          <SystemLoginPage
            onBack={() => setSystemLoginOpen(false)}
            onLoginSuccess={handleLoginSuccess}
            onOpenPolicy={() => setPolicyOpen(true)}
          />
        ) : (
          <>
            {activeTab === "home" && (
              <HomePage
                onGoExplore={() => switchTab("explore")}
                onGoPractice={() => switchTab("practice")}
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
                onZaloLinked={handleZaloLinked}
                onOpenSystemLogin={() => setSystemLoginOpen(true)}
                onPromptLogin={openLoginModal}
                onLogout={handleLogout}
                onOpenPolicy={() => setPolicyOpen(true)}
                onSubHeaderChange={setSubHeaderTitle}
              />
            )}
          </>
        )}
      </main>

      {!systemLoginOpen && <BottomNav activeTab={activeTab} onChange={switchTab} disabled={false} />}

      <LoginModal
        open={loginModal.open}
        reason={loginModal.reason}
        onClose={() => setLoginModal({ open: false, reason: "" })}
        onZaloLinked={handleZaloLinked}
        onOpenSystemLogin={() => setSystemLoginOpen(true)}
        onOpenPolicy={() => setPolicyOpen(true)}
      />

      <LegalPolicyModal open={policyOpen} onClose={() => setPolicyOpen(false)} />
    </div>
  );
}
