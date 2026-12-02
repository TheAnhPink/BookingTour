import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import './../../styles/home.css';

const TOURS_PER_PAGE = 3;

export default function FeaturedTours() {
  const { data, loading } = useFetch(homeApi.getFeaturedTours, ['featuredTours']);
  const [pageIndex, setPageIndex] = useState(0);

  const tours = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    return [];
  }, [data]);

  const totalPages = Math.max(1, Math.ceil(tours.length / TOURS_PER_PAGE));

  useEffect(() => {
    if (pageIndex >= totalPages) {
      setPageIndex(0);
    }
  }, [pageIndex, totalPages]);

  if (loading) {
    return (
      <section className="ft-section">
        <div className="ft-inner-wide">
          <div className="ft-loading">Đang tải tour nổi bật...</div>
        </div>
      </section>
    );
  }

  if (!tours || tours.length === 0) {
    return null;
  }

  const start = pageIndex * TOURS_PER_PAGE;
  const visibleTours = tours.slice(start, start + TOURS_PER_PAGE);

  const handlePrev = () => {
    setPageIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev >= totalPages - 1 ? 0 : prev + 1));
  };

  return (
    <section className="ft-section" aria-label="Tour nổi bật">
      <div className="ft-inner-wide">
        <div className="ft-header">
          <div>
            <span className="ft-eyebrow">GỢI Ý HÀNH TRÌNH</span>
            <h2>Tour Nổi Bật</h2>
            <p>
              Truyền cảm hứng cho chuyến đi tiếp theo với những hành trình được nhiều du khách yêu thích.
            </p>
          </div>

          <div className="ft-header-right">
            <Link to="/find-your-tour" className="ft-view-all">
              Xem tất cả tour →
            </Link>

            {totalPages > 1 && (
              <div className="ft-top-arrows">
                <button
                  type="button"
                  className="ft-arrow-btn"
                  onClick={handlePrev}
                  aria-label="Nhóm tour nổi bật trước"
                >
                  ‹
                </button>
                <span className="ft-page-count">
                  {pageIndex + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  className="ft-arrow-btn"
                  onClick={handleNext}
                  aria-label="Nhóm tour nổi bật tiếp theo"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="ft-stage">
          
          <div className="ft-grid">
            {visibleTours.map((tour) => (
              <article key={tour.maTour} className="ft-card">
                <Link to={`/tour/${tour.maTour}`} className="ft-media">
                  <img
                    src={
                      tour.hinhAnhChinh ||
                      `https://picsum.photos/seed/tour-${tour.maTour}/700/460`
                    }
                    alt={tour.tenTour}
                    loading="lazy"
                  />
                  {tour.thoiLuong && (
                    <span className="ft-duration">{tour.thoiLuong}</span>
                  )}
                </Link>

                <div className="ft-body">
                  {tour.diemDen && (
                    <div className="ft-dest">📍 {tour.diemDen}</div>
                  )}
                  <h3 className="ft-title">
                    <Link to={`/tour/${tour.maTour}`}>{tour.tenTour}</Link>
                  </h3>

                  <div className="ft-footer">
                    <div className="ft-price-box">
                      <span className="ft-price-label">Giá từ</span>
                      <strong className="ft-price-value">
                        {typeof tour.giaNguoiLon === 'number'
                          ? `${tour.giaNguoiLon.toLocaleString('vi-VN')} đ`
                          : 'Liên hệ'}
                      </strong>
                    </div>

                    <Link to={`/tour/${tour.maTour}`} className="ft-btn">
                      Xem Tour
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          
        </div>

        {totalPages > 1 && (
          <div className="ft-dots" role="tablist" aria-label="Chọn trang tour nổi bật">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`ft-dot ${pageIndex === idx ? 'is-active' : ''}`}
                onClick={() => setPageIndex(idx)}
                aria-label={`Trang tour nổi bật ${idx + 1}`}
                aria-selected={pageIndex === idx}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}