import { Link } from 'react-router-dom';
import '../../styles/deals.css';

export default function DealCard({ deal }) {
  const formatDiscount = () => {
    if (deal.loaiGiamGia === 'PHAN_TRAM' || deal.loaiGiamGia === 'Phần trăm') {
      return `Giảm ${deal.giaTriGiam}%`;
    }
    const amount = Number(deal.giaTriGiam);
    if (!Number.isNaN(amount) && amount > 0) {
      return `Giảm ${amount.toLocaleString('vi-VN')} đ`;
    }
    return 'Ưu đãi đặc biệt';
  };

  const formattedEndDate = deal.ngayKetThuc
    ? new Date(deal.ngayKetThuc).toLocaleDateString('vi-VN')
    : 'Số lượng có hạn';

  const tourLink = deal.maTour
    ? `/tour/${deal.maTour}`
    : `/find-your-tour?maKhuyenMai=${deal.maKhuyenMai}&tenKM=${encodeURIComponent(
        deal.tenChuongTrinh || ''
      )}`;

  return (
    <article className="dl-card">
      <div className="dl-card-media">
        <img
          src={
            deal.hinhAnh ||
            deal.hinhAnhChinh ||
            `https://picsum.photos/seed/deal-${deal.maKhuyenMai}/700/460`
          }
          alt={deal.tenChuongTrinh}
          loading="lazy"
        />
        <span className="dl-card-badge">{formatDiscount()}</span>
      </div>

      <div className="dl-card-body">
        <div className="dl-card-meta">
          <span className="dl-card-tag">Ưu Đãi Có Thời Hạn</span>
          <span className="dl-card-deadline">Hạn áp dụng: {formattedEndDate}</span>
        </div>

        <h3 className="dl-card-title">{deal.tenChuongTrinh}</h3>

        {deal.moTa && <p className="dl-card-desc">{deal.moTa}</p>}

        <div className="dl-card-footer">
          <Link to={tourLink} className="dl-card-cta">
            Xem Tour Áp Dụng →
          </Link>
        </div>
      </div>
    </article>
  );
}