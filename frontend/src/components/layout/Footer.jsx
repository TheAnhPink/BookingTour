import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/layout.css';

export default function Footer() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setFirstName('');
    setEmail('');
  };

  return (
    <footer className="bt-footer" aria-label="Chân trang">
      {/* Dải đăng ký bản tin đơn giản */}
      <div className="bt-newsletter-row">
        <div className="bt-container bt-newsletter-inner">
          <div className="bt-newsletter-label">NHẬN THÔNG BÁO NẾU CÓ THÊM THÔNG TIN VỀ TOUR</div>

          {subscribed ? (
            <div className="bt-newsletter-done">
              Đã đăng ký nhận thông tin hành trình và ưu đãi mới.
            </div>
          ) : (
            <form className="bt-newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input
                type="text"
                placeholder="Tên của bạn"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                aria-label="Tên của bạn"
              />
              <input
                type="email"
                required
                placeholder="emailcuaban@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Địa chỉ email"
              />
              <button type="submit">ĐĂNG KÝ</button>
            </form>
          )}
        </div>
      </div>

      {/* Lưới liên kết tối giản */}
      <div className="bt-container bt-links-grid">
        <div className="bt-col">
          <h4>WWWTRAVEL</h4>
          <ul>
            <li><Link to="/find-your-tour">Tìm Tour</Link></li>
            <li><Link to="/deals">Ưu Đãi</Link></li>
            <li><Link to="/insight">Cỗ Máy Cảm Xúc</Link></li>
            <li><Link to="/why-collette">Vì Sao Chọn Chúng Tôi</Link></li>
          </ul>
        </div>

        <div className="bt-col">
          <h4>THÔNG TIN HỮU ÍCH</h4>
          <ul>
            <li><Link to="/why-collette/our-values">Giá Trị Cốt Lõi</Link></li>
            <li><Link to="/why-collette/sustainable-travel">Du Lịch Bền Vững</Link></li>
            <li><Link to="/find-your-tour">Lịch Khởi Hành</Link></li>
            <li><Link to="/deals">Điều Kiện Ưu Đãi</Link></li>
          </ul>
        </div>

        <div className="bt-col">
          <h4>ĐIỂM ĐẾN &amp; TRẢI NGHIỆM</h4>
          <ul>
            <li><Link to="/find-your-tour?tenTim=Châu%20Á">Châu Á</Link></li>
            <li><Link to="/find-your-tour?tenTim=Châu%20Âu">Châu Âu</Link></li>
            <li><Link to="/find-your-tour?tenTim=Châu%20Phi">Châu Phi</Link></li>
            <li><Link to="/find-your-tour?tenTim=Biển">Nghỉ Dưỡng Biển</Link></li>
          </ul>
        </div>

        <div className="bt-col">
          <h4>HÀNH TRÌNH</h4>
          <ul>
            <li><Link to="/insight">Gợi Ý Theo Cảm Xúc</Link></li>
            <li><Link to="/find-your-tour">Tour Trọn Gói</Link></li>
            <li><Link to="/deals">Khuyến Mãi Giới Hạn</Link></li>
            <li><Link to="/">Trang Chủ</Link></li>
          </ul>
        </div>
      </div>

      {/* Dòng bản quyền dưới cùng */}
      <div className="bt-bottom">
        <div className="bt-container bt-bottom-inner">
          <span>© 2026 WWWTravel. Bảo lưu mọi quyền.</span>
          <span>Khởi hành cùng những trải nghiệm đáng nhớ</span>
        </div>
      </div>
    </footer>
  );
}