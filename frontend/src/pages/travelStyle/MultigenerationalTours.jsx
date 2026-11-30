import { Link } from 'react-router-dom';
import useStyleTours, { formatShortTourName } from '../../hooks/useStyleTours';
import '../../styles/travelStyle.css';

export default function MultigenerationalTours() {
  const { tours, totalElements, loading, heroImage, moments } = useStyleTours({ size: 9 });

  return (
    <div className="classic-style-page">
      <section className="cs-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="cs-hero-overlay">
          <div className="container cs-hero-content">
            <span className="cs-hero-eyebrow">PHONG CÁCH DU LỊCH</span>
            <h1>Multigenerational Travel</h1>
            <p className="cs-hero-tagline">
              Gắn kết nhiều thế hệ và lưu giữ những kỷ niệm gia đình đáng nhớ qua từng chuyến đi.
            </p>
            <div className="cs-hero-actions">
              <Link to="/find-your-tour" className="cs-btn-primary">
                Xem Tất Cả {totalElements > 0 ? `${totalElements} ` : ''}Tour
              </Link>
              <a href="#multigen-tour-list" className="cs-btn-outline">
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
            <strong className="cs-info-value">Gia đình đa thế hệ</strong>
            <span className="cs-info-sub">Phù hợp cho nhiều độ tuổi cùng đồng hành</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">MỨC ĐỘ HOẠT ĐỘNG</span>
            <strong className="cs-info-value">Nhẹ nhàng &amp; Thuận tiện</strong>
            <span className="cs-info-sub">Cân đối thời gian nghỉ ngơi hợp lý</span>
          </div>
          <div className="cs-info-item">
            <span className="cs-info-label">TRẢI NGHIỆM NỔI BẬT</span>
            <strong className="cs-info-value">Kỷ niệm chung cả gia đình</strong>
            <span className="cs-info-sub">Lịch trình rõ ràng, an tâm tổ chức</span>
          </div>
        </div>
      </section>

      <section className="cs-overview">
        <div className="container">
          <div className="cs-overview-header">
            <span className="cs-section-kicker">TẠI SAO CHỌN MULTIGENERATIONAL</span>
            <h2>Niềm Vui Cho Mọi Lứa Tuổi Trong Một Chuyến Đi</h2>
            <p>
              Hành trình được lựa chọn để các thành viên trong gia đình đều có điểm chạm thú vị riêng và dành nhiều thời gian bên nhau.
            </p>
          </div>

          <div className="cs-pillars-grid">
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">01</div>
              <h3>Điểm Đến Dễ Tiếp Cận</h3>
              <p>Ưu tiên các điểm tham quan thuận tiện di chuyển cho cả người lớn tuổi và trẻ nhỏ.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">02</div>
              <h3>Trải Nghiệm Đa Dạng</h3>
              <p>Kết hợp tham quan, ẩm thực và nghỉ ngơi để mỗi thành viên đều thấy thoải mái.</p>
            </div>
            <div className="cs-pillar-card">
              <div className="cs-pillar-num">03</div>
              <h3>Gắn Kết Gia Đình</h3>
              <p>Tạo thêm nhiều khoảnh khắc quây quần ý nghĩa ngoài nhịp sống bận rộn thường ngày.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="multigen-tour-list" className="cs-tours-section">
        <div className="container">
          <div className="cs-section-head">
            <div>
              <span className="cs-section-kicker">DỮ LIỆU TOUR TRỰC TIẾP</span>
              <h2>Các Hành Trình Phù Hợp Gia Đình</h2>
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
                    <span className="cs-tour-badge">{tour.tenLoaiTour || 'Family'}</span>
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
              <h2>Khoảnh Khắc Đáng Nhớ Cùng Gia Đình</h2>
            </div>
            <div className="cs-moments-grid">
              {moments.map((imgUrl, index) => (
                <div key={`${imgUrl}-${index}`} className="cs-moment-item">
                  <img src={imgUrl} alt={`Khoảnh khắc gia đình ${index + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}