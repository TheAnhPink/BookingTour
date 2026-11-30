import { Link } from 'react-router-dom';
import useStyleTours, { formatShortTourName } from '../../hooks/useStyleTours';
import '../../styles/travelStyle.css';

export default function PrivateGroupTours() {
  const { tours, totalElements, loading, heroImage, moments } = useStyleTours({ size: 9 });

  return (
    <div className="classic-style-page">
      <section className="cs-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Private Group Tours</h1>
            <p className="cs-hero-tagline">
              Nhóm của bạn, nhịp độ của bạn và hành trình được tổ chức riêng cho tập thể của bạn.
            </p>
            <div className="cs-hero-actions">
              <Link to="/find-your-tour" className="cs-btn-primary">
                Xem Tất Cả {totalElements > 0 ? `${totalElements} ` : ''}Tour
              </Link>
              <a href="#private-group-tour-list" className="cs-btn-outline">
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
            <strong className="cs-info-value">Tùy chỉnh theo nhóm riêng</strong>
            <span className="cs-info-sub">Gia đình, hội bạn hoặc đoàn doanh nghiệp</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Tùy biến linh hoạt</strong>
            <span className="cs-info-sub">Điều chỉnh nhịp độ theo nhu cầu của đoàn</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Không gian riêng tư &amp; Chủ động</strong>
            <span className="cs-info-sub">Dịch vụ tập trung phục vụ nhóm của bạn</span>
          </div>
        </div>
      </section>

      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">TẠI SAO CHỌN PRIVATE GROUP</span>
            <h2>Hành Trình Riêng Tư, Gắn Kết Từng Thành Viên</h2>
            <p>
              Phù hợp cho các tập thể muốn đồng hành cùng nhau trên một hành trình riêng, thoải mái trao đổi và chủ động thời gian.
            </p>
          </div>

          <div className="cs-pillars-grid">
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">01</div>
              <h3>Lịch Trình Chủ Động</h3>
              <p>Dễ dàng điều chỉnh thời gian và điểm tham quan phù hợp với đặc thù của đoàn.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">02</div>
              <h3>Tính Riêng Tư Cao</h3>
              <p>Trải nghiệm trọn vẹn cùng những người quen biết mà không ghép đoàn lạ.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">03</div>
              <h3>Phù Hợp Nhiều Mục Đích</h3>
              <p>Lý tưởng cho chuyến du lịch kỷ niệm, nghỉ dưỡng tập thể hoặc gắn kết đội ngũ.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="private-group-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Gợi Ý Hành Trình Cho Đoàn Riêng</h2>
            </div>
            <Link to="/find-your-tour" className="cs-link-all">
              Xem toàn bộ tour →
            </Link>
          </div>

          {loading ? (
            <div className="cs-state-box">Đang tải danh sách tour từ cơ sở dữ liệu...</div>
          ) : tours.length === 0 ? (
            <div className="cs-state-box">Hiện chưa có tour nào trong cơ sở dữ liệu.</div>
          ) : (
            <div className="cs-tour-grid">
              {tours.map((tour) => (
                <article key={tour.maTour} className="cs-tour-card">
                  <Link to={`/tour/${tour.maTour}`} className="cs-tour-media">
                    <img
                      src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                      alt={tour.tenTour}
                    />
                    <span className="cs-tour-badge">{tour.tenLoaiTour || 'Private Group'}</span>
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
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Private Group</h2>
            </div>
            <div className="cs-moments-grid">
              {moments.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="cs-moment-item">
                  <img src={imgUrl} alt={`Khoảnh khắc Private Group ${index + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}