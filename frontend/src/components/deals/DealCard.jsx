import { Link } from 'react-router-dom';
import './../../styles/deals.css';

export default function DealCard({ deal }) {
    const formatDiscount = () => {
        if (deal.loaiGiamGia === 'PHAN_TRAM' || deal.loaiGiamGia === 'Phần trăm') {
            return `Giảm ${deal.giaTriGiam}%`;
        }
        return `Giảm ${deal.giaTriGiam?.toLocaleString('vi-VN')} đ`;
    };

    return (
        <div className="deal-card">
            <div className="deal-card-img">
                <img src={`https://picsum.photos/seed/deal${deal.maKhuyenMai}/600/400`} alt={deal.tenChuongTrinh} />
                <span className="deal-badge">{formatDiscount()}</span>
            </div>
            <div className="deal-card-info">
                <div className="deal-card-top">
                    <span>⏱ Hạn: {new Date(deal.ngayKetThuc).toLocaleDateString('vi-VN')}</span>
                </div>
                <h3>{deal.tenChuongTrinh}</h3>
                <p style={{ color: '#666', fontSize: '14px', marginBottom: '15px' }}>
                    {deal.moTa}
                </p>
                
                <div className="deal-price-row" style={{ justifyContent: 'flex-end' }}>
                    <Link to="/find-your-tour" className="btn-view-deal" style={{textDecoration: 'none'}}>
                        Xem Tour Áp Dụng
                    </Link>
                </div>
            </div>
        </div>
    );
}