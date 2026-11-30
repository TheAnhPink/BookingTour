import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/travelStyle.css';

function formatShortTourName(rawName, fallbackDest = '') {
  const text = (rawName || '').trim();
  if (!text) return fallbackDest;
  const afterColon = text.includes(':')
    ? text.split(':').slice(1).join(':').trim()
    : text;
  const withoutDuration = afterColon
    .replace(/\s*\d+\s*(Ngày|Days?|Đêm|N\d+Đ).*$/i, '')
    .trim();
  return withoutDuration || afterColon || fallbackDest;
}

export default function ClassicTours() {
  const phongCach = 'Khám phá';

  const [tours, setTours] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    tourApi
      .getTours({ phongCach, trang: 0, size: 9 })
      .then((res) => {
        if (!active) return;
        const data = res?.data || {};
        const list = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setTours(list);
        setTotalElements(
          typeof data.totalElements === 'number' ? data.totalElements : list.length
        );
      })
      .catch((err) => {
        console.error('Lỗi tải dữ liệu Classic Tours:', err);
        if (active) {
          setTours([]);
          setTotalElements(0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroImage = useMemo(() => {
    const found = tours.find((t) => Boolean(t?.hinhAnhChinh));
    return (
      found?.hinhAnhChinh ||
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80'
    );
  }, [tours]);

  const moments = useMemo(() => {
    return tours
      .map((t) => t?.hinhAnhChinh)
      .filter((img) => Boolean(img))
      .slice(0, 6);
  }, [tours]);

  return (
    <div className="classic-style-page">
      {/* 1. HERO BANNER KIỂU COLLETTE */}
      <section
        className="cs-hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Classic Tours</h1>
            <p className="cs-hero-tagline">
              Khám phá những điểm đến biểu tượng với hành trình trọn gói, cân bằng giữa tham quan văn hóa đặc sắc và thời gian tự do trải nghiệm.
            </p>
            <div className="cs-hero-actions">
              <Link
                to={`/find-your-tour`}
                className="cs-btn-primary"
              >
                Xem Tất Cả Tour
              </Link>
              <a href="#classic-tour-list" className="cs-btn-outline">
                Khám Phá Hành Trình
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH THÔNG SỐ NHANH (INFO BAR) */}
      <section className="cs-infobar">
        <div className="container cs-infobar-grid">
          <div className="cs-info-item">
            <span className="cs-info-label">QUY MÔ ĐOÀN</span>
            <strong className="cs-info-value">Nhóm tiêu chuẩn (18 – 36 khách)</strong>
            <span className="cs-info-sub">Không khí sôi nổi, dễ dàng kết nối</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Vừa phải &amp; Linh hoạt</strong>
            <span className="cs-info-sub">Phù hợp đa số du khách yêu khám phá</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Điểm đến kinh điển trọn gói</strong>
            <span className="cs-info-sub">Khách sạn trung tâm, hướng dẫn viên suốt tuyến</span>
          </div>
        </div>
      </section>

      {/* 3. GIỚI THIỆU & 3 GIÁ TRỊ CỐT LÕI CỦA CLASSIC TOURS */}
      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">TẠI SAO CHỌN CLASSIC TOURS</span>
            <h2>Hành Trình Kinh Điển, Trải Nghiệm Trọn Vẹn</h2>
            <p>
              Dòng tour <strong>Classic</strong> được thiết kế dành cho những du khách muốn chinh phục các kỳ quan nổi tiếng nhất thế giới mà không phải lo lắng về khâu tổ chức, di chuyển hay lưu trú.
            </p>
          </div>

          <div className="cs-pillars-grid">
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">01</div>
              <h3>Điểm Đến Biểu Tượng</h3>
              <p>
                Tận mắt chiêm ngưỡng những công trình lịch sử, di sản văn hóa và danh thắng trứ danh tại mỗi quốc gia bạn đặt chân tới.
              </p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">02</div>
              <h3>Trải Nghiệm Văn Hóa Bản Địa</h3>
              <p>
                Thưởng thức ẩm thực địa phương đặc trưng, giao lưu cùng người bản xứ và lắng nghe câu chuyện sống động từ hướng dẫn viên giàu kinh nghiệm.
              </p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">03</div>
              <h3>Lịch Trình Hài Hòa</h3>
              <p>
                Kết hợp khéo léo giữa các hoạt động tham quan có hướng dẫn và khoảng thời gian tự do để bạn khám phá theo sở thích riêng.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DANH SÁCH TOUR CLASSIC TỪ DATABASE (LƯỚI 3 CỘT) */}
      <section id="classic-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Các Hành Trình Classic Nổi Bật</h2>
            </div>
            <Link
              to={`/find-your-tour`}
              className="cs-link-all"
            >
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
                    <span className="cs-tour-badge">
                      {tour.tenLoaiTour || 'Classic'}
                    </span>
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

      {/* 5. KHOẢNH KHẮC TRÊN HÀNH TRÌNH (MOMENTS TỪ ẢNH TOUR DB) */}
      {moments.length > 0 && (
        <section className="cs-moments-section">
          <div className="container">
            <div className="cs-overview-header">
              <span className="cs-section-kicker">THƯ VIỆN HÌNH ẢNH</span>
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Classic Tours</h2>
            </div>

            <div className="cs-moments-grid">
              {moments.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="cs-moment-item">
                  <img
                    src={imgUrl}
                    alt={`Khoảnh khắc Classic Tour ${index + 1}`}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}