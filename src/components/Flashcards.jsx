import React, { useRef, useState } from "react";
import { apiRequest, createUuidHex, friendlyError } from "../services/apiClient";
import { speakEnglish } from "../services/speechService";
import { IconVolume } from "./Icons";

export default function Flashcards({ token }) {
  const [opened, setOpened] = useState(false);
  const [cards, setCards] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const lockRef = useRef(false);
  const pendingRef = useRef(null);

  async function loadDueCards() {
    if (lockRef.current || pendingRef.current) return;
    lockRef.current = true;
    setLoading(true);
    setError("");
    setOpened(true);
    try {
      const data = await apiRequest("/api/v1/me/reviews/due?limit=20", { token, auth: true });
      if (!Array.isArray(data.reviews)) throw new Error("INVALID");
      setCards(data.reviews);
      setRevealed(false);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      lockRef.current = false;
      setLoading(false);
    }
  }

  async function submitRating(rating) {
    if (lockRef.current || !cards.length) return;
    if (!pendingRef.current) {
      try {
        pendingRef.current = {
          wordId: cards[0].wordId,
          rating,
          reviewId: createUuidHex(),
        };
      } catch {
        setError("Không thể tạo lượt ôn tập. Vui lòng thử lại.");
        return;
      }
    }
    const event = pendingRef.current;
    lockRef.current = true;
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/api/v1/me/reviews/" + encodeURIComponent(event.wordId), {
        method: "POST",
        token,
        auth: true,
        body: { reviewId: event.reviewId, rating: event.rating },
      });
      if (!result.nextReviewAt || typeof result.intervalDays !== "number") throw new Error("INVALID");
      pendingRef.current = null;
      setCards((list) => list.slice(1));
      setRevealed(false);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      lockRef.current = false;
      setLoading(false);
    }
  }

  const card = cards[0];

  return (
    <section className="gs-card" aria-label="Ôn từ vựng thông minh SRS">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>Ôn từ vựng SRS</h2>
        <span className="gs-chip purple">Ghi nhớ sâu</span>
      </div>
      <p style={{ margin: "0 0 14px", fontSize: 13.5, color: "#646A82" }}>
        Hệ thống tự nhắc lại đúng thời điểm giúp bạn nhớ từ vựng lâu gấp 3 lần.
      </p>

      {!opened ? (
        <button type="button" className="gs-btn-primary" disabled={loading} onClick={loadDueCards}>
          Bắt đầu ôn tập ngay
        </button>
      ) : (
        <>
          {loading && <p role="status" style={{ fontSize: 13.5, color: "#6C5CE7" }}>Đang đồng bộ thẻ ôn tập…</p>}
          {error && (
            <div role="alert" className="gs-alert-error" style={{ margin: "0 0 12px" }}>
              <span>{error}</span>
              <button
                type="button"
                className="gs-chip"
                disabled={loading}
                onClick={pendingRef.current ? () => submitRating(pendingRef.current.rating) : loadDueCards}
              >
                Thử lại
              </button>
            </div>
          )}

          {!loading && !error && !card && (
            <div style={{ textAlign: "center", padding: "12px 0" }}>
              <p style={{ margin: "0 0 12px", fontSize: 14, color: "#646A82" }}>
                Tuyệt vời! Hiện chưa có từ nào đến hạn ôn tập.
              </p>
              <button type="button" className="gs-btn-soft" onClick={loadDueCards}>
                Kiểm tra lại
              </button>
            </div>
          )}

          {card && (
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#6C5CE7", marginBottom: 8 }}>
                Còn {cards.length} từ trong lượt ôn này
              </div>
              <div
                style={{
                  background: "linear-gradient(155deg, #F8F7FF 0%, #EDE9FE 100%)",
                  borderRadius: 18,
                  padding: 18,
                  marginBottom: 12,
                }}
              >
                <div className="gs-word-head">
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#181B2C" }}>{card.word}</div>
                    {card.phonetic && (
                      <div style={{ fontSize: 14, color: "#6C5CE7", marginTop: 2 }}>{card.phonetic}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="gs-speak-btn"
                    onClick={() => speakEnglish(card.word)}
                    aria-label={`Phát âm ${card.word}`}
                  >
                    <IconVolume />
                  </button>
                </div>

                {revealed && (
                  <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(108,92,231,0.16)" }}>
                    <div style={{ fontSize: 15.5, fontWeight: 700, color: "#181B2C", marginBottom: 6 }}>
                      {card.meaning}
                    </div>
                    {card.exampleEn && (
                      <p style={{ margin: "0 0 4px", fontSize: 13.5, color: "#374151" }}>{card.exampleEn}</p>
                    )}
                    {card.exampleVi && (
                      <p style={{ margin: 0, fontSize: 13, color: "#646A82" }}>{card.exampleVi}</p>
                    )}
                  </div>
                )}
              </div>

              {!revealed ? (
                <button
                  type="button"
                  className="gs-btn-primary"
                  disabled={loading}
                  onClick={() => setRevealed(true)}
                >
                  Lật thẻ xem nghĩa
                </button>
              ) : (
                <div>
                  <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: "#646A82" }}>
                    Mức độ ghi nhớ của bạn:
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {[
                      ["again", "Ôn lại", "#FEE2E2", "#B91C1C"],
                      ["hard", "Hơi khó", "#FEF3C7", "#B45309"],
                      ["good", "Nhớ tốt", "#DCFCE7", "#15803D"],
                      ["easy", "Rất dễ", "#DBEAFE", "#1D4ED8"],
                    ].map(([rating, label, bg, color]) => (
                      <button
                        key={rating}
                        type="button"
                        disabled={loading || !!pendingRef.current}
                        onClick={() => submitRating(rating)}
                        style={{
                          height: 44,
                          borderRadius: 12,
                          background: bg,
                          color,
                          fontSize: 14,
                          fontWeight: 700,
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="gs-btn-outline"
            style={{ marginTop: 10 }}
            disabled={loading || !!pendingRef.current}
            onClick={() => {
              setOpened(false);
              setError("");
            }}
          >
            Thu gọn thẻ ôn
          </button>
        </>
      )}
    </section>
  );
}
