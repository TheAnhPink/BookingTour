import { Link } from 'react-router-dom';
import useStyleTours, { formatShortTourName } from '../../hooks/useStyleTours';
import '../../styles/travelStyle.css';

export default function CruiseTours() {
  const phongCach = 'Nghỉ dưỡng';
  const { tours, totalElements, loading, heroImage, moments } = useStyleTours({
    phongCach,
    size: 9,
  });

  return (
    <div className="classic-style-page">
      <section className="cs-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Cruise Tours</h1>
            <p className="cs-hero-tagline">
              Chỉ cần mở hành lý một lần và thức dậy mỗi sáng tại một điểm đến mới đầy mê hoặc.
            </p>
            <div className="cs-hero-actions">
              <Link to="/find-your-tour" className="cs-btn-primary">
                Xem Tất Cả {totalElements > 0 ? `${totalElements} ` : ''}Tour
              </Link>
              <a href="#cruise-tour-list" className="cs-btn-outline">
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
            <strong className="cs-info-value">Linh hoạt theo hải trình</strong>
            <span className="cs-info-sub">Không gian nghỉ dưỡng sang trọng, tiện nghi</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Nhẹ nhàng &amp; Thư thái</strong>
            <span className="cs-info-sub">Phù hợp cho kỳ nghỉ dưỡng trọn vẹn</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Lưu trú cao cấp &amp; Cảnh đẹp</strong>
            <span className="cs-info-sub">Lịch trình thư giãn, không cần đổi hành lý liên tục</span>
          </div>
        </div>
      </section>

      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">TẠI SAO CHỌN CRUISE TOURS</span>
            <h2>Nghỉ Dưỡng Thư Thái, Khám Phá Đa Điểm Đến</h2>
            <p>
              Dòng tour <strong>Nghỉ dưỡng / Cruise</strong> mang lại trải nghiệm nhẹ nhàng, thoải mái để bạn tận hưởng trọn vẹn từng khoảnh khắc bên gia đình và bạn bè.
            </p>
          </div>

          <div className="cs-pillars-grid">
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">01</div>
              <h3>Không Gian Nghỉ Dưỡng Tiện Nghi</h3>
              <p>Tận hưởng dịch vụ lưu trú chất lượng và không gian thư giãn xuyên suốt chuyến đi.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">02</div>
              <h3>Điểm Dừng Chân Chọn Lọc</h3>
              <p>Khám phá những thắng cảnh nổi bật với thời gian tham quan hợp lý, không vội vã.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">03</div>
              <h3>Nhịp Độ Nhẹ Nhàng</h3>
              <p>Cân bằng giữa tham quan và nghỉ ngơi giúp bạn tái tạo năng lượng hiệu quả.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="cruise-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Các Hành Trình Nghỉ Dưỡng Nổi Bật</h2>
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
                    <span className="cs-tour-badge">{tour.tenLoaiTour || 'Cruise'}</span>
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
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Cruise Tours</h2>
            </div>
            <div className="cs-moments-grid">
              {moments.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="cs-moment-item">
                  <img src={imgUrl} alt={`Khoảnh khắc Cruise Tour ${index + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}