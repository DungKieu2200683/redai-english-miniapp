import React, { useEffect, useState } from "react";
import { MainHeader } from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import LegalPolicyModal from "./components/LegalPolicyModal";
import LoginModal from "./components/LoginModal";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import ListeningPage from "./pages/ListeningPage";
import GamesPage from "./pages/GamesPage";
import AccountPage from "./pages/AccountPage";
import SystemLoginPage from "./pages/SystemLoginPage";
import { apiRequest } from "./services/apiClient";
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
    const nextToken = res.token || token;
    if (res.token) setToken(res.token);
    setUser(res.user);
    saveSession(nextToken, res.user);
    setNotice(res.profileOnly ? "Đã liên kết hồ sơ Zalo thành công!" : "Liên kết tài khoản Zalo thành công!");
  }

  function handleProfileUpdated(nextUser) {
    setUser(nextUser);
    saveSession(token, nextUser);
  }

  function handleStatsUpdated(stats) {
    if (!stats) return;
    setUser((prev) => {
      const nextUser = { ...(prev || {}), stats };
      saveSession(token, nextUser);
      return nextUser;
    });
  }

  useEffect(() => {
    if (!token) return;
    apiRequest("/api/v1/me/overview", { token, auth: true })
      .then((res) => {
        if (res?.stats) handleStatsUpdated(res.stats);
      })
      .catch(() => {});
  }, [token]);

  async function handleAddXp({ xp = 0, words = 0, games = 0 }) {
    if (!token) return;
    try {
      const res = await apiRequest("/api/auth/me/xp", {
        method: "POST",
        token,
        auth: true,
        body: { xp, words, games },
      });
      if (res?.stats) handleStatsUpdated(res.stats);
    } catch {}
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
                token={token}
                user={user}
                onPromptLogin={openLoginModal}
                onNotice={setNotice}
                onAddXp={handleAddXp}
                onStatsUpdated={handleStatsUpdated}
                onSubHeaderChange={setSubHeaderTitle}
              />
            )}

            {activeTab === "chat" && <ChatPage />}

            {activeTab === "listening" && (
              <ListeningPage token={token} onAddXp={handleAddXp} onStatsUpdated={handleStatsUpdated} />
            )}

            {activeTab === "games" && (
              <GamesPage
                token={token}
                onAddXp={handleAddXp}
                onStatsUpdated={handleStatsUpdated}
                onSubHeaderChange={setSubHeaderTitle}
              />
            )}

            {activeTab === "account" && (
              <AccountPage
                token={token}
                user={user}
                onZaloLinked={handleZaloLinked}
                onOpenSystemLogin={() => setSystemLoginOpen(true)}
                onPromptLogin={openLoginModal}
                onProfileUpdated={handleProfileUpdated}
                onStatsUpdated={handleStatsUpdated}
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
