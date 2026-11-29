import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import './../../styles/home.css';

export default function WhatsNew() {
    // Gọi API lấy danh sách khuyến mãi đang chạy
    const { data: deals, loading } = useFetch(homeApi.getActiveDeals);

    if (loading || !deals || deals.length === 0) {
        return null;
    }

    // Hàm format hiển thị mức giảm giá
    const formatDiscount = (deal) => {
        if (deal.loaiGiamGia === 'Phần trăm' || deal.loaiGiamGia === 'PHAN_TRAM') {
            return `Giảm ${deal.giaTriGiam}%`;
        }
        return `Giảm ${deal.giaTriGiam?.toLocaleString('vi-VN')} đ`;
    };

    const mainDeal = deals[0];
    const subDeals = deals.slice(1, 3);

    return (
        <section className="section whats-new">
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>Dive Into What's New</h2>
                        <p>Explore the latest deals and destinations.</p>
                    </div>
                    {/* Có thể trỏ đến trang /deals nếu có */}
                    <a href="/deals" className="see-all">See All →</a>
                </div>

                <div className="whats-grid">
                    {/* 1. THẺ LỚN (Khuyến mãi đầu tiên) */}
                    {mainDeal && (
                        <div className="whats-card large">
                            <img 
                                src={`https://picsum.photos/seed/deal${mainDeal.maKhuyenMai}/800/500`} 
                                alt={mainDeal.tenChuongTrinh} 
                            />
                            <div className="whats-overlay">
                                <span className="whats-tag">Hot Deal</span>
                                <h3>{mainDeal.tenChuongTrinh}</h3>
                                <p style={{ fontSize: '16px', margin: '10px 0', color: '#f4b400', fontWeight: 'bold' }}>
                                    {formatDiscount(mainDeal)}
                                </p>
                                <a href="#" className="btn btn-white btn-sm">Discover</a>
                            </div>
                        </div>
                    )}

                    {/* 2. CỘT BÊN PHẢI (2 Khuyến mãi tiếp theo) */}
                    <div className="whats-col">
                        {subDeals.map((deal, index) => (
                            <div key={deal.maKhuyenMai} className="whats-card small">
                                <img 
                                    src={`https://picsum.photos/seed/deal${deal.maKhuyenMai}/500/300`} 
                                    alt={deal.tenChuongTrinh} 
                                />
                                <div className="whats-overlay">
                                    <span className="whats-tag">Limited Offer</span>
                                    <h4>{deal.tenChuongTrinh}</h4>
                                    <p style={{ fontSize: '14px', marginTop: '5px', color: '#f4b400', fontWeight: 'bold' }}>
                                        {formatDiscount(deal)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}