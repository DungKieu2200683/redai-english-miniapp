import React, { useEffect, useState } from "react";
import { GAME_FAST_PHRASES, GAME_FAST_VOCAB, GAME_TENSE_CHALLENGE } from "../data/topicsData";
import { apiRequest } from "../services/apiClient";
import { SubpageHeader } from "../components/AppHeader";
import { IconChevronRight } from "../components/Icons";

const GAMES = [
  { id: "fast-vocab", title: "Fast Vocab", desc: "Phản xạ chọn nghĩa từ vựng trong 30 giây", tag: "Tốc độ", items: GAME_FAST_VOCAB, timed: true },
  { id: "fast-phrases", title: "Fast Phrases", desc: "Ghi nhớ nhanh các cụm động từ giao tiếp", tag: "Cơ bản", items: GAME_FAST_PHRASES, timed: false },
  { id: "tense-challenge", title: "Tense Challenge", desc: "Thử thách chia thì tiếng Anh chuẩn xác", tag: "Ngữ pháp", items: GAME_TENSE_CHALLENGE, timed: false },
];

export default function GamesPage({ token, onAddXp, onStatsUpdated, onSubHeaderChange }) {
  const [games, setGames] = useState(GAMES);
  const [activeGame, setActiveGame] = useState(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState("");

  useEffect(() => {
    apiRequest("/api/v1/sections?type=game&includeItems=true", { token })
      .then((res) => {
        if (Array.isArray(res?.sections) && res.sections.length > 0) {
          const liveGames = res.sections
            .filter((s) => Array.isArray(s.items) && s.items.length > 0)
            .map((s) => ({
              id: s.id,
              title: s.title,
              desc: s.subtitle || "",
              tag: s.badge || "Trò chơi",
              timed: Boolean(s.metadata?.timed),
              items: s.items.map((it) => ({
                q: it.title,
                options: Array.isArray(it.extra?.options) ? it.extra.options : [],
                a: it.extra?.answer || "",
              })),
            }));
          if (liveGames.length > 0) setGames(liveGames);
        }
      })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!activeGame?.timed || done) return;
    if (timeLeft <= 0) {
      finishGame(score);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [activeGame, timeLeft, done]);

  function startGame(game) {
    setActiveGame(game);
    setIdx(0);
    setScore(0);
    setTimeLeft(30);
    setDone(false);
    setPicked("");
    onSubHeaderChange?.(game.title);
  }

  function closeGame() {
    setActiveGame(null);
    onSubHeaderChange?.(null);
  }

  function finishGame(finalScore) {
    setDone(true);
    const earnedXp = Math.max(10, finalScore * 15);
    if (token && activeGame) {
      apiRequest("/api/v1/games/sessions", {
        method: "POST",
        token,
        auth: true,
        body: {
          gameId: activeGame.id,
          score: finalScore,
          totalQuestions: activeGame.items.length,
          xpEarned: earnedXp,
        },
      })
        .then((res) => {
          if (res?.stats) onStatsUpdated?.(res.stats);
        })
        .catch(() => {
          onAddXp?.({ xp: earnedXp, games: 1 });
        });
    }
  }

  function handleAnswer(opt) {
    if (picked || done) return;
    const item = activeGame.items[idx];
    const isCorrect = opt === item.a;
    const nextScore = isCorrect ? score + 1 : score;
    setPicked(opt);
    setScore(nextScore);

    setTimeout(() => {
      setPicked("");
      if (idx + 1 >= activeGame.items.length) {
        finishGame(nextScore);
      } else {
        setIdx((i) => i + 1);
      }
    }, 550);
  }

  if (activeGame) {
    const item = activeGame.items[idx];
    const pct = Math.round(((idx + 1) / activeGame.items.length) * 100);
    return (
      <div>
        <SubpageHeader title={activeGame.title} onBack={closeGame} />
        <div className="gs-px">
          {done ? (
            <div className="gs-card" style={{ textAlign: "center", padding: 24 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#FF3B30", letterSpacing: 0.5 }}>HOÀN THÀNH</div>
              <h2 style={{ margin: "8px 0 6px", fontSize: 24, fontWeight: 800 }}>
                {score} / {activeGame.items.length} câu đúng
              </h2>
              <p style={{ margin: "0 0 18px", fontSize: 14, color: "#64748B" }}>
                Bạn nhận được +{Math.max(10, score * 15)} XP vào hồ sơ học viên.
              </p>
              <button type="button" className="gs-btn-primary" onClick={() => startGame(activeGame)}>
                Chơi lại
              </button>
              <button type="button" className="gs-btn-outline" style={{ marginTop: 8 }} onClick={closeGame}>
                Chọn trò chơi khác
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, fontWeight: 700, color: "#64748B" }}>
                <span>Câu {idx + 1} / {activeGame.items.length}</span>
                <span style={{ color: activeGame.timed && timeLeft <= 10 ? "#FF3B30" : "#0F172A" }}>
                  Điểm: {score}{activeGame.timed ? ` · ${timeLeft}s` : ""}
                </span>
              </div>
              <div style={{ height: 5, borderRadius: 999, background: "#ECEEF2", marginBottom: 16, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "#FF3B30", borderRadius: 999, transition: "width 0.2s" }} />
              </div>
              <div className="gs-card" style={{ padding: 20, marginBottom: 14 }}>
                <div style={{ fontSize: 19, fontWeight: 800, color: "#0F172A", lineHeight: 1.4 }}>{item.q}</div>
              </div>
              {item.options.map((opt) => {
                let cls = "gs-option-btn";
                if (picked) {
                  if (opt === item.a) cls += " correct";
                  else if (opt === picked) cls += " wrong";
                }
                return (
                  <button key={opt} type="button" className={cls} onClick={() => handleAnswer(opt)}>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Dark Featured Challenge Card cực sang */}
      <section className="gs-dark-hero">
        <div className="gs-hero-kicker" style={{ color: "#FCA5A5" }}>Nổi bật tuần này</div>
        <h2 className="gs-hero-title">Tense Challenge</h2>
        <p className="gs-hero-desc">Luyện phản xạ chia thì nhanh và tích XP lên cấp độ mới.</p>
        <button
          type="button"
          className="gs-btn-primary"
          style={{ position: "relative", zIndex: 2, height: 42 }}
          onClick={() => startGame(games[games.length - 1] || games[0])}
        >
          Bắt đầu thử thách
        </button>
      </section>

      <div className="gs-section-head">
        <h2 className="gs-section-title">Trò chơi phản xạ</h2>
      </div>
      <div className="gs-list-group">
        {games.map((g, idx) => (
          <button key={g.id} type="button" className="gs-list-row" onClick={() => startGame(g)}>
            <span className="gs-row-num">0{idx + 1}</span>
            <div className="gs-row-body">
              <h3 className="gs-row-title">{g.title}</h3>
              <p className="gs-row-desc">{g.desc}</p>
            </div>
            <span className="gs-row-meta">{g.tag}</span>
            <IconChevronRight />
          </button>
        ))}
      </div>
    </div>
  );
}
