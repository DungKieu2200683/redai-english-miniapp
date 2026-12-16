import React, { useEffect, useState } from "react";
import { GAME_FAST_PHRASES, GAME_FAST_VOCAB, GAME_TENSE_CHALLENGE } from "../data/topicsData";
import { SubpageHeader } from "../components/AppHeader";
import { IconChevronRight } from "../components/Icons";

const GAMES = [
  { id: "fast-vocab", title: "Fast Vocab", desc: "Phản xạ chọn nghĩa từ vựng trong 30 giây", tag: "Tốc độ", items: GAME_FAST_VOCAB, timed: true },
  { id: "fast-phrases", title: "Fast Phrases", desc: "Ghi nhớ nhanh các cụm động từ giao tiếp", tag: "Cơ bản", items: GAME_FAST_PHRASES, timed: false },
  { id: "tense-challenge", title: "Tense Challenge", desc: "Thử thách chia thì tiếng Anh chuẩn xác", tag: "Ngữ pháp", items: GAME_TENSE_CHALLENGE, timed: false },
];

export default function GamesPage({ onAddXp, onSubHeaderChange }) {
  const [activeGame, setActiveGame] = useState(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState("");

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
    onAddXp?.({ xp: earnedXp, games: 1 });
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
    return (
      <div>
        <SubpageHeader title={activeGame.title} onBack={closeGame} />
        <div className="gs-px">
          {done ? (
            <div className="gs-card" style={{ textAlign: "center", padding: 22 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#FF3B30" }}>HOÀN THÀNH</div>
              <h2 style={{ margin: "8px 0 6px", fontSize: 22 }}>
                {score} / {activeGame.items.length} câu đúng
              </h2>
              <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "#667085" }}>
                Bạn nhận được +{Math.max(10, score * 15)} XP vào hồ sơ học viên!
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
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 13, fontWeight: 700, color: "#667085" }}>
                <span>Câu {idx + 1} / {activeGame.items.length}</span>
                <span>Điểm: {score}{activeGame.timed ? ` · ${timeLeft}s` : ""}</span>
              </div>
              <div className="gs-card" style={{ padding: 18, marginBottom: 14 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#101828", lineHeight: 1.4 }}>{item.q}</div>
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
      <section className="gs-focus-card" style={{ marginBottom: 16 }}>
        <div className="gs-focus-eyebrow">Thử thách tuần này</div>
        <h2 className="gs-focus-title">Tense Challenge</h2>
        <p className="gs-focus-desc">Luyện phản xạ chia thì nhanh và tích điểm XP lên cấp độ mới.</p>
        <button
          type="button"
          className="gs-focus-btn-main"
          style={{ width: "100%" }}
          onClick={() => startGame(GAMES[2])}
        >
          Chơi ngay
        </button>
      </section>

      <div className="gs-section-head">
        <h2 className="gs-section-title">Trò chơi phản xạ</h2>
      </div>
      <div className="gs-list-group">
        {GAMES.map((g) => (
          <button key={g.id} type="button" className="gs-list-row" onClick={() => startGame(g)}>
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
