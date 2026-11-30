import { Link } from 'react-router-dom';
import '../../styles/layout.css';

export default function Footer() {
  return (
    <footer className="ftv-footer" aria-label="Chân trang">
      {/* Dải truyền cảm hứng năng động */}
      <div className="ftv-top-band">
        <div className="ftv-container ftv-top-inner">
          <div className="ftv-top-copy">
            <span className="ftv-kicker">SẴN SÀNG LÊN ĐƯỜNG?</span>
            <h3>Mỗi chuyến đi là một câu chuyện đang chờ bạn viết tiếp.</h3>
          </div>
          <div className="ftv-top-actions">
            <Link to="/insight" className="ftv-pill-accent">
              ✦ Cỗ Máy Cảm Xúc
            </Link>
            <Link to="/find-your-tour" className="ftv-pill-ghost">
              Khám Phá Tour →
            </Link>
          </div>
        </div>
      </div>

      {/* Nội dung chính 4 cột */}
      <div className="ftv-container ftv-main-grid">
        <div className="ftv-brand-col">
          <Link to="/" className="ftv-logo">
            <span className="ftv-logo-badge" aria-hidden="true">🌍</span>
            <span>
              <strong>Collette</strong>
              <small>Hành Trình Trọn Vẹn</small>
            </span>
          </Link>

          <p className="ftv-tagline">
            Thiết kế bởi đam mê xê dịch, đồng hành cùng từng cảm xúc của bạn trên mọi cung đường.
          </p>

          <div className="ftv-vibe-tags">
            <span>Năng động</span>
            <span>Bền vững</span>
            <span>Tận tâm</span>
          </div>
        </div>

        <div className="ftv-col">
          <h4>Khám Phá</h4>
          <ul>
            <li><Link to="/find-your-tour">Tìm Tour &amp; Điểm Đến</Link></li>
            <li><Link to="/deals">Ưu Đãi Nổi Bật</Link></li>
            <li><Link to="/insight">Cỗ Máy Cảm Xúc</Link></li>
            <li><Link to="/">Tour Mới &amp; Tiêu Điểm</Link></li>
          </ul>
        </div>

        <div className="ftv-col">
          <h4>Về Chúng Tôi</h4>
          <ul>
            <li><Link to="/why-collette">Vì Sao Chọn Collette</Link></li>
            <li><Link to="/why-collette/our-values">Giá Trị Cốt Lõi</Link></li>
            <li><Link to="/why-collette/sustainable-travel">Du Lịch Bền Vững</Link></li>
            <li><Link to="/why-collette">Đội Ngũ Đồng Hành</Link></li>
          </ul>
        </div>

        <div className="ftv-col">
          <h4>Hỗ Trợ &amp; Trải Nghiệm</h4>
          <ul>
            <li><Link to="/deals">Chính Sách Ưu Đãi</Link></li>
            <li><Link to="/find-your-tour">Tư Vấn Lịch Trình</Link></li>
            <li><Link to="/why-collette/sustainable-travel">Du Lịch Có Trách Nhiệm</Link></li>
            <li><Link to="/why-collette/our-values">Cam Kết Dịch Vụ</Link></li>
          </ul>
        </div>
      </div>

      {/* Thanh bản quyền dưới cùng */}
      <div className="ftv-bottom-bar">
        <div className="ftv-container ftv-bottom-inner">
          <p>© 2026 Collette Travel. Giữ toàn bộ quyền được bảo hộ.</p>
          <span className="ftv-bottom-note">Khởi hành • Trải nghiệm • Kết nối</span>
        </div>
      </div>
    </footer>
  );
}