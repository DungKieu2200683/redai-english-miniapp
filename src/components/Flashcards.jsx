import React, {useRef, useState} from 'react';

// Retain the event until confirmed: a retry must use the same id and rating.
export default function Flashcards({token, req, friendly}) {
  const [opened, setOpened] = useState(false);
  const [cards, setCards] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const pending = useRef(null);
  async function load() {
    if (lock.current || pending.current) return;
    lock.current = true; setLoading(true); setError(''); setOpened(true);
    try {
      const data = await req('/api/v1/me/reviews/due?limit=20', {token, auth:true});
      if (!Array.isArray(data.reviews)) throw new Error('INVALID');
      setCards(data.reviews); setRevealed(false);
    } catch (e) { setError(friendly(e)); }
    finally { lock.current = false; setLoading(false); }
  }
  async function rate(rating) {
    if (lock.current || !cards.length) return;
    if (!pending.current) {
      try {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        pending.current = {wordId:cards[0].wordId, rating, reviewId:Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('')};
      } catch (_) { setError('Không thể tạo lượt ôn tập. Vui lòng thử lại.'); return; }
    }
    const event = pending.current;
    lock.current = true; setLoading(true); setError('');
    try {
      const result = await req('/api/v1/me/reviews/' + encodeURIComponent(event.wordId), {method:'POST', token, auth:true, body:{reviewId:event.reviewId, rating:event.rating}});
      if (!result.nextReviewAt || typeof result.intervalDays !== 'number') throw new Error('INVALID');
      pending.current = null; setCards(list => list.slice(1)); setRevealed(false);
    } catch (e) { setError(friendly(e)); }
    finally { lock.current = false; setLoading(false); }
  }
  const card = cards[0];
  return <section className="zma-card" aria-label="Ôn từ vựng">
    <h2 className="zma-card-title">Ôn từ vựng</h2><p>Ôn đúng lúc để ghi nhớ lâu hơn.</p>
    {!opened ? <button className="zma-btn-primary" disabled={loading} onClick={load}>Bắt đầu ôn tập</button> : <>
      {loading && <p role="status">Đang xử lý…</p>}
      {error && <div role="alert" className="zma-alert-error"><span>{error}</span><button className="error-retry" disabled={loading} onClick={pending.current ? () => rate(pending.current.rating) : load}>Thử lại</button></div>}
      {!loading && !error && !card && <><p>Hiện chưa có từ nào cần ôn.</p><button className="secondary" onClick={load}>Kiểm tra lại</button></>}
      {card && <><p>Còn {cards.length} từ trong lượt này</p><div className="item"><strong>{card.word}</strong>{card.phonetic && <p>{card.phonetic}</p>}{revealed && <><p>{card.meaning}</p>{card.exampleEn && <p>{card.exampleEn}</p>}{card.exampleVi && <p>{card.exampleVi}</p>}</>}</div>
        {!revealed ? <button className="zma-btn-primary" disabled={loading} onClick={() => setRevealed(true)}>Xem nghĩa</button> : <><p>Bạn nhớ từ này thế nào?</p><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{[['again','Ôn lại'],['hard','Khó'],['good','Nhớ'],['easy','Dễ']].map(([rating,label]) => <button key={rating} className="secondary" disabled={loading || !!pending.current} onClick={() => rate(rating)}>{label}</button>)}</div></>}
      </>}
      <button className="back" disabled={loading || !!pending.current} onClick={() => {setOpened(false); setError('');}}>Đóng</button>
      {pending.current && !loading && <p>Vui lòng thử lại để xác nhận lượt ôn trước khi đóng.</p>}
    </>}
  </section>;
}
