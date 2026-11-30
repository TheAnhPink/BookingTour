import { Link } from 'react-router-dom';
import '../../styles/deals.css';

export default function DealsHero() {
  const scrollToDeals = () => {
    const el = document.getElementById('current-deals-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="dl-hero" aria-label="Ưu đãi tour du lịch có thời hạn">
      <div className="dl-hero-overlay">
        <div className="dl-container dl-hero-inner">
          <nav className="dl-breadcrumb" aria-label="Điều hướng">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Ưu đãi &amp; Khuyến mãi</span>
          </nav>

          <span className="dl-eyebrow">ƯU ĐÃI CÓ THỜI HẠN • CHƯƠNG TRÌNH ĐẶC BIỆT</span>
          <h1>Tiết Kiệm Hấp Dẫn Cho Các Hành Trình Trọn Gói</h1>
          <p>
            Cập nhật thường xuyên các chương trình khuyến mãi giới hạn thời gian cho những hành trình được dẫn dắt bởi đội ngũ chuyên gia giàu kinh nghiệm.
          </p>

          <div className="dl-hero-actions">
            <button type="button" className="dl-btn-primary" onClick={scrollToDeals}>
              Xem Ưu Đãi Đang Mở
            </button>
            <Link to="/find-your-tour" className="dl-btn-outline-light">
              Khám Phá Tất Cả Tour
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}