import { Link } from 'react-router-dom';
import useStyleTours, { formatShortTourName } from '../../hooks/useStyleTours';
import '../../styles/travelStyle.css';

export default function SmallGroupTours() {
  const { tours, totalElements, loading, heroImage, moments } = useStyleTours({ size: 9 });

  return (
    <div className="classic-style-page">
      <section className="cs-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Small Group Explorations</h1>
            <p className="cs-hero-tagline">
              Hành trình nhóm nhỏ tinh gọn, mở ra trải nghiệm gần gũi và sâu sắc hơn.
            </p>
            <div className="cs-hero-actions">
              <Link to="/find-your-tour" className="cs-btn-primary">
                Xem Tất Cả {totalElements > 0 ? `${totalElements} ` : ''}Tour
              </Link>
              <a href="#small-group-tour-list" className="cs-btn-outline">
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
            <strong className="cs-info-value">Tối đa 16 khách</strong>
            <span className="cs-info-sub">Gọn nhẹ, linh hoạt và thân thiện</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Vừa phải</strong>
            <span className="cs-info-sub">Dễ dàng tiếp cận các điểm đến</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Khám phá sâu sắc</strong>
            <span className="cs-info-sub">Lịch trình chọn lọc, dịch vụ chu đáo</span>
          </div>
        </div>
      </section>

      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">TẠI SAO CHỌN SMALL GROUP</span>
            <h2>Đoàn Gọn Nhẹ, Hành Trình Trọn Vẹn</h2>
            <p>
              Quy mô nhóm nhỏ giúp việc di chuyển, tham quan và trao đổi thông tin trở nên thuận tiện, thoải mái hơn.
            </p>
          </div>

          <div className="cs-pillars-grid">
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">01</div>
              <h3>Di Chuyển Linh Hoạt</h3>
              <p>Dễ dàng tiếp cận các khu vực tham quan và tối ưu thời gian trên đường.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">02</div>
              <h3>Hỗ Trợ Sát Sao</h3>
              <p>Hướng dẫn viên dễ dàng quan tâm và hỗ trợ từng thành viên trong đoàn.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">03</div>
              <h3>Trải Nghiệm Chất Lượng</h3>
              <p>Tập trung vào các điểm nhấn đặc trưng của từng vùng đất.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="small-group-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Các Hành Trình Small Group Nổi Bật</h2>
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
                    <span className="cs-tour-badge">{tour.tenLoaiTour || 'Small Group'}</span>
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
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Small Group</h2>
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