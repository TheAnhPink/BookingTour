import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import './../../styles/home.css';

const ITEMS_PER_SLIDE = 3;

export default function WhatsNew() {
  const { data, loading } = useFetch(homeApi.getActiveDeals, ['activeDeals']);
  const [slideIndex, setSlideIndex] = useState(0);

  const deals = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    return [];
  }, [data]);

  const totalSlides = Math.max(1, Math.ceil(deals.length / ITEMS_PER_SLIDE));

  useEffect(() => {
    if (slideIndex >= totalSlides) {
      setSlideIndex(0);
    }
  }, [slideIndex, totalSlides]);

  if (loading || deals.length === 0) {
    return null;
  }

  const formatDiscount = (deal) => {
    if (deal.loaiGiamGia === 'Phần trăm' || deal.loaiGiamGia === 'PHAN_TRAM') {
      return `Giảm ${deal.giaTriGiam}%`;
    }
    if (typeof deal.giaTriGiam === 'number') {
      return `Giảm ${deal.giaTriGiam.toLocaleString('vi-VN')} đ`;
    }
    return 'Ưu đãi đặc biệt';
  };

  const getDealImage = (deal, size = '900/600') => {
    return (
      deal.hinhAnh ||
      deal.hinhAnhChinh ||
      `https://picsum.photos/seed/deal-${deal.maKhuyenMai ?? 'item'}/${size}`
    );
  };

  const getDealLink = (deal) => {
    if (deal.maTour) return `/tour/${deal.maTour}`;
    if (deal.maKhuyenMai) {
      return `/find-your-tour?tenTim=${encodeURIComponent(deal.tenChuongTrinh || '')}`;
    }
    return '/find-your-tour';
  };

  const startIdx = slideIndex * ITEMS_PER_SLIDE;
  const currentGroup = deals.slice(startIdx, startIdx + ITEMS_PER_SLIDE);
  const mainDeal = currentGroup[0];
  const subDeals = currentGroup.slice(1, 3);

  const handlePrev = () => {
    setSlideIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
  };

  return (
    <section className="wn-fullwidth-section" aria-label="Khám phá ưu đãi mới">
      <div className="wn-inner-wide">
        <div className="wn-header-bar">
          <div>
            <span className="wn-eyebrow">ƯU ĐÃI &amp; ĐIỂM ĐẾN MỚI</span>
            <h2>Khám Phá Những Điều Mới Mẻ</h2>
            <p>Cập nhật các chương trình khuyến mãi và hành trình nổi bật dành cho bạn.</p>
          </div>

          <div className="wn-header-controls">
            <Link to="/find-your-tour" className="wn-see-all">
              Xem tất cả →
            </Link>

            {totalSlides > 1 && (
              <div className="wn-nav-arrows">
                <button
                  type="button"
                  className="wn-arrow-btn"
                  onClick={handlePrev}
                  aria-label="Ưu đãi trước"
                >
                  ‹
                </button>
                <span className="wn-slide-indicator">
                  {slideIndex + 1} / {totalSlides}
                </span>
                <button
                  type="button"
                  className="wn-arrow-btn"
                  onClick={handleNext}
                  aria-label="Ưu đãi tiếp theo"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="wn-carousel-stage">
          {totalSlides > 1 && (
            <button
              type="button"
              className="wn-side-arrow wn-side-arrow--left"
              onClick={handlePrev}
              aria-label="Chuyển sang nhóm ưu đãi trước"
            >
              ‹
            </button>
          )}

          <div className="wn-showcase-grid">
            {mainDeal && (
              <article className="wn-card wn-card--large">
                <img
                  src={getDealImage(mainDeal, '1000/650')}
                  alt={mainDeal.tenChuongTrinh}
                  loading="lazy"
                />
                <div className="wn-overlay">
                  <span className="wn-badge wn-badge--hot">Ưu Đãi Nổi Bật</span>
                  <h3>{mainDeal.tenChuongTrinh}</h3>
                  <div className="wn-discount-highlight">{formatDiscount(mainDeal)}</div>
                  <Link to={getDealLink(mainDeal)} className="wn-cta-btn">
                    Khám Phá Ngay
                  </Link>
                </div>
              </article>
            )}

            {subDeals.length > 0 && (
              <div className="wn-side-stack">
                {subDeals.map((deal, idx) => (
                  <article
                    key={deal.maKhuyenMai ?? idx}
                    className="wn-card wn-card--small"
                  >
                    <img
                      src={getDealImage(deal, '700/420')}
                      alt={deal.tenChuongTrinh}
                      loading="lazy"
                    />
                    <div className="wn-overlay">
                      <span className="wn-badge">Số Lượng Có Hạn</span>
                      <h4>{deal.tenChuongTrinh}</h4>
                      <div className="wn-discount-sub">{formatDiscount(deal)}</div>
                      <Link to={getDealLink(deal)} className="wn-inline-link">
                        Xem chi tiết →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {totalSlides > 1 && (
            <button
              type="button"
              className="wn-side-arrow wn-side-arrow--right"
              onClick={handleNext}
              aria-label="Chuyển sang nhóm ưu đãi tiếp theo"
            >
              ›
            </button>
          )}
        </div>
      </div>
    </section>
  );
}