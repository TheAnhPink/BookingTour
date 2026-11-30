import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import useStyleTours, { formatShortTourName } from '../../hooks/useStyleTours';
import '../../styles/travelStyle.css';

export default function FaithBasedTours() {
  const phongCach = 'Văn hóa';
  const { tours, totalElements, loading: loadingTours, heroImage, moments } = useStyleTours({
    phongCach,
    size: 9,
  });

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const firstTourId = tours[0]?.maTour;

  useEffect(() => {
    if (!firstTourId) {
      setReviews([]);
      return;
    }

    let active = true;
    setLoadingReviews(true);

    axiosClient
      .get(`/danh-gia/tour/${firstTourId}`)
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, [firstTourId]);

  const loading = loadingTours || loadingReviews;

  return (
    <div className="classic-style-page">
      <section className="cs-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Faith-Based Travel</h1>
            <p className="cs-hero-tagline">
              Những hành trình giàu chiều sâu văn hóa, lịch sử và chiêm nghiệm ý nghĩa.
            </p>
            <div className="cs-hero-actions">
              <Link to="/find-your-tour" className="cs-btn-primary">
                Xem Tất Cả {totalElements > 0 ? `${totalElements} ` : ''}Tour
              </Link>
              <a href="#faith-tour-list" className="cs-btn-outline">
                Khám Phá Hành Trình
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="cs-infobar">
        <div className="container cs-infobar-grid">
          <div className="cs-info-item">
            <span className="cs-info-label">QUY MÔ ĐOÀN</span>
            <strong className="cs-info-value">Nhóm nhỏ gắn kết</strong>
            <span className="cs-info-sub">Không gian trang nhã, đồng điệu</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Linh hoạt theo điểm đến</strong>
            <span className="cs-info-sub">Tham quan di sản và không gian văn hóa</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Chiều sâu lịch sử &amp; Văn hóa</strong>
            <span className="cs-info-sub">Lịch trình ý nghĩa, giàu trải nghiệm</span>
          </div>
        </div>
      </section>

      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">CẢM NHẬN THỰC TẾ</span>
            <h2>Đánh Giá Từ Du Khách</h2>
            <p>
              Những chia sẻ thực tế từ hệ thống đánh giá dành cho hành trình thuộc nhóm <strong>{phongCach}</strong>.
            </p>
          </div>

          {loading ? (
            <div className="cs-state-box">Đang tải đánh giá...</div>
          ) : reviews.length === 0 ? (
            <div className="cs-state-box">Tour Văn hóa này chưa có ai đánh giá.</div>
          ) : (
            <div className="cs-pillars-grid">
              {reviews.slice(0, 6).map((rev, idx) => (
                <div key={rev.maDanhGia ?? idx} className="cs-pillar-card">
                  <div className="cs-pillar-num">{rev.soSao ?? 5} ★</div>
                  <h3>“{rev.binhLuan}”</h3>
                  <p>- {rev.tenNguoiDung || 'Khách hàng'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="faith-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Các Hành Trình Văn Hóa Nổi Bật</h2>
            </div>
            <Link to="/find-your-tour" className="cs-link-all">
              Xem toàn bộ tour →
            </Link>
          </div>

          {loading ? (
            <div className="cs-state-box">Đang tải danh sách tour từ cơ sở dữ liệu...</div>
          ) : tours.length === 0 ? (
            <div className="cs-state-box">
              Hiện chưa có tour thuộc phong cách <strong>{phongCach}</strong> trong cơ sở dữ liệu.
            </div>
          ) : (
            <div className="cs-tour-grid">
              {tours.map((tour) => (
                <article key={tour.maTour} className="cs-tour-card">
                  <Link to={`/tour/${tour.maTour}`} className="cs-tour-media">
                    <img
                      src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                      alt={tour.tenTour}
                    />
                    <span className="cs-tour-badge">{tour.tenLoaiTour || phongCach}</span>
                  </Link>
                  <div className="cs-tour-body">
                    <div className="cs-tour-dest">{tour.diemDen}</div>
                    <h3 className="cs-tour-title">
                      <Link to={`/tour/${tour.maTour}`}>
                        {formatShortTourName(tour.tenTour, tour.diemDen)}
                      </Link>
                    </h3>
                    <p className="cs-tour-full">{tour.tenTour}</p>
                    <div className="cs-tour-footer">
                      <div className="cs-tour-price">
                        <span>Giá trọn gói từ</span>
                        <strong>
                          {typeof tour.giaNguoiLon === 'number'
                            ? `${tour.giaNguoiLon.toLocaleString('vi-VN')} đ`
                            : 'Liên hệ'}
                        </strong>
                      </div>
                      <Link to={`/tour/${tour.maTour}`} className="cs-tour-btn">
                        Xem Chi Tiết
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {moments.length > 0 && (
        <section className="cs-moments-section">
          <div className="container">
            <div className="cs-overview-header">
              <span className="cs-section-kicker">THƯ VIỆN HÌNH ẢNH</span>
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Faith-Based Travel</h2>
            </div>
            <div className="cs-moments-grid">
              {moments.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="cs-moment-item">
                  <img src={imgUrl} alt={`Khoảnh khắc ${index + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}