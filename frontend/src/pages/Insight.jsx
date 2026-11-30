import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import '../styles/insight.css';

function splitIntoParagraphs(text) {
  if (!text || typeof text !== 'string') return [];
  const clean = text.trim();
  if (!clean) return [];

  const byNewline = clean
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (byNewline.length > 1) return byNewline;

  const sentences = clean.match(/[^.!?…]+[.!?…]+(\s|$)/g);
  if (!sentences || sentences.length <= 2) return [clean];

  const groups = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const chunk = sentences
      .slice(i, i + 2)
      .join('')
      .trim();
    if (chunk) groups.push(chunk);
  }
  return groups;
}

export default function Insight() {
  const [userInput, setUserInput] = useState('');
  const [submittedFeeling, setSubmittedFeeling] = useState('');
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [transitionKey, setTransitionKey] = useState(0);

  // Ẩn Footer khi ở trang nhập liệu chuyên biệt này
  useEffect(() => {
    document.body.classList.add('fe-no-footer');
    return () => {
      document.body.classList.remove('fe-no-footer');
    };
  }, []);

  const normalizedTours = useMemo(() => {
    if (Array.isArray(tours)) return tours;
    if (Array.isArray(tours?.content)) return tours.content;
    if (Array.isArray(tours?.data)) return tours.data;
    return [];
  }, [tours]);

  const sendMessage = async (text) => {
    const cleanText = (text || '').trim();
    if (!cleanText || loading) return;

    setSubmittedFeeling(cleanText);
    setUserInput('');
    setLoading(true);
    setErrorMsg('');
    setHasSearched(true);
    setTransitionKey((k) => k + 1);

    try {
      const res = await axiosClient.post('/tour/ai-feeling', { message: cleanText });
      setTours(res?.data ?? []);
      setTransitionKey((k) => k + 1);
    } catch (error) {
      console.error('Lỗi gọi AI:', error);
      setTours([]);
      setErrorMsg('Xin lỗi, hiện tại chưa thể phản hồi. Bạn thử gửi lại sau nhé.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await sendMessage(userInput);
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      await sendMessage(userInput);
    }
  };

  const handleBack = () => {
    setTransitionKey((k) => k + 1);
    setHasSearched(false);
    setSubmittedFeeling('');
    setTours([]);
    setErrorMsg('');
    setUserInput('');
  };

  const topTour = normalizedTours[0];
  const storyParagraphs = useMemo(() => {
    if (!topTour?.moTa) return [];
    return splitIntoParagraphs(topTour.moTa);
  }, [topTour]);

  // Trạng thái 1: Màn hình mở đầu
  if (!hasSearched) {
    return (
      <div key={`landing-${transitionKey}`} className="fe-workspace fe-workspace--landing fe-fade-enter">
        <div className="fe-landing-inner">
          <h1 className="fe-landing-title">
            <span>THE</span> FEELINGS ENGINE
          </h1>
          <p className="fe-landing-kicker">
            KHÁM PHÁ THẾ GIỚI CÙNG CÔNG CỤ GỢI Ý CẢM XÚC AI
          </p>

          <div className="fe-landing-divider" />

          <h2 className="fe-landing-heading">Ai nói máy móc không có trái tim?</h2>
          <p className="fe-landing-copy">
            Cỗ máy cảm xúc của chúng tôi kết hợp sự thấu hiểu con người với công nghệ AI. Chỉ cần chia sẻ cảm giác bạn muốn có, hệ thống sẽ gợi ý hành trình phù hợp nhất. Với mọi cảm xúc, luôn có một điểm đến dành cho bạn.
          </p>

          <form className="fe-landing-box" onSubmit={handleSubmit}>
            <textarea
              rows={2}
              className="fe-landing-textarea"
              placeholder="Bắt đầu nhập tin nhắn của bạn tại đây..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="submit"
              className="fe-send-circle"
              disabled={!userInput.trim()}
              aria-label="Gửi cảm xúc"
            >
              ↑
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Trạng thái 2: Màn hình sau khi nhấn Enter / gửi lệnh
  return (
    <div key={`thread-${transitionKey}`} className="fe-workspace fe-workspace--thread fe-fade-enter">
      {/* Thanh điều hướng trên */}
      <div className="fe-thread-topbar">
        <button type="button" className="fe-back-btn" onClick={handleBack}>
          ‹ QUAY LẠI
        </button>

        <div className="fe-topbar-actions">
          <button
            type="button"
            className="fe-icon-btn"
            onClick={() => submittedFeeling && sendMessage(submittedFeeling)}
            title="Gợi ý lại"
            aria-label="Gợi ý lại"
          >
            ↻
          </button>
          <button
            type="button"
            className="fe-icon-btn"
            onClick={handleBack}
            title="Nhập lại từ đầu"
            aria-label="Nhập lại từ đầu"
          >
            ✎
          </button>
        </div>
      </div>

      {/* Vùng nội dung chính */}
      <div className="fe-thread-container">
        {submittedFeeling && (
          <div className="fe-user-bubble-wrap fe-item-enter">
            <div className="fe-user-bubble">{submittedFeeling}</div>
          </div>
        )}

        {loading && (
          <div className="fe-thread-reply fe-item-enter">
            <p className="fe-story-para fe-muted">
              Đang cảm nhận tâm trạng của bạn và tìm hành trình phù hợp...
            </p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="fe-thread-reply fe-item-enter">
            <p className="fe-story-para fe-error">{errorMsg}</p>
          </div>
        )}

        {!loading && !errorMsg && normalizedTours.length === 0 && (
          <div className="fe-thread-reply fe-item-enter">
            <p className="fe-story-para">
              Mình chưa tìm thấy hành trình khớp rõ với mô tả này. Bạn thử nhập thêm về không gian, điểm đến hoặc cảm giác bạn muốn có nhé.
            </p>
          </div>
        )}

        {!loading && !errorMsg && normalizedTours.length > 0 && (
          <div className="fe-thread-reply fe-item-enter">
            <p className="fe-story-para">
              Mình rất vui được đồng hành cùng cảm xúc <strong>“{submittedFeeling}”</strong> của bạn. Dưới đây là những gợi ý hành trình dành cho bạn.
            </p>

            {topTour && (
              <div className="fe-tour-feature-heading">
                <strong>{topTour.tenTour}</strong>
                {topTour.diemDen ? ` — ${topTour.diemDen}` : ''}
              </div>
            )}

            {storyParagraphs.length > 0 ? (
              storyParagraphs.map((para, i) => (
                <p
                  key={i}
                  className="fe-story-para fe-item-enter"
                  style={{ animationDelay: `${Math.min(i * 70, 280)}ms` }}
                >
                  {para}
                </p>
              ))
            ) : (
              topTour && (
                <p className="fe-story-para">
                  Hành trình {topTour.tenTour}
                  {topTour.diemDen ? ` tại ${topTour.diemDen}` : ''} mang đến những trải nghiệm đáng nhớ phù hợp với tâm trạng bạn đang tìm kiếm.
                </p>
              )
            )}

            <div className="fe-tour-cards fe-item-enter">
              {normalizedTours.map((tour, idx) => (
                <article key={tour.maTour ?? idx} className="fe-tour-item">
                  <img
                    src={
                      tour.hinhAnhChinh ||
                      `https://picsum.photos/seed/feeling-${tour.maTour ?? idx}/600/380`
                    }
                    alt={tour.tenTour}
                    loading="lazy"
                  />
                  <div className="fe-tour-item-body">
                    <span className="fe-tour-item-dest">
                      {tour.diemDen || 'Điểm đến nổi bật'}
                    </span>
                    <h4>{tour.tenTour}</h4>
                    {typeof tour.giaNguoiLon === 'number' && (
                      <div className="fe-tour-item-price">
                        Từ {tour.giaNguoiLon.toLocaleString('vi-VN')} đ
                      </div>
                    )}
                    <Link to={`/tour/${tour.maTour}`} className="fe-tour-item-link">
                      Khám phá ngay →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Thanh nhập liệu cố định cuối trang */}
      <div className="fe-bottom-bar-wrap">
        <form className="fe-bottom-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            className="fe-bottom-input"
            placeholder="Bắt đầu nhập tin nhắn của bạn tại đây..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            type="submit"
            className="fe-send-circle"
            disabled={loading || !userInput.trim()}
            aria-label="Gửi tin nhắn"
          >
            ↑
          </button>
        </form>
      </div>
    </div>
  );
}