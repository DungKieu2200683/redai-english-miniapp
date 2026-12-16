import React, { useState } from "react";
import { MainHeader } from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import LegalPolicyModal from "./components/LegalPolicyModal";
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
  const [langLabel, setLangLabel] = useState("VI");

  function switchTab(nextTab) {
    setActiveTab(nextTab);
    setSubHeaderTitle(null);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleLoginSuccess(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    saveSession(nextToken, nextUser);
    setNotice("Đăng nhập thành công!");
    setActiveTab("home");
    setSubHeaderTitle(null);
  }

  function handleLogout() {
    setToken("");
    setUser(null);
    clearSession();
    setNotice("Đã đăng xuất an toàn.");
    setSubHeaderTitle(null);
  }

  return (
    <div className="gs-shell">
      {!subHeaderTitle && (
        <MainHeader
          langLabel={langLabel}
          onToggleLang={() => setLangLabel((l) => (l === "VI" ? "EN" : "VI"))}
        />
      )}

      <main className="gs-main" style={subHeaderTitle ? { paddingTop: 0 } : undefined}>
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
            onNeedLogin={() => switchTab("account")}
            onNotice={setNotice}
            onSubHeaderChange={setSubHeaderTitle}
          />
        )}

        {activeTab === "practice" && (
          <PracticePage
            token={token}
            onNeedLogin={() => switchTab("account")}
            onGoExplore={() => switchTab("explore")}
          />
        )}

        {activeTab === "account" && (
          <AccountPage
            token={token}
            user={user}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            onOpenPolicy={() => setPolicyOpen(true)}
            onSubHeaderChange={setSubHeaderTitle}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChange={switchTab} disabled={false} />
      <LegalPolicyModal open={policyOpen} onClose={() => setPolicyOpen(false)} />
    </div>
  );
}
