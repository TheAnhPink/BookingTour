import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dealApi } from '../../api/deals/dealApi';
import useFetch from '../../hooks/useFetch';
import DealCard from './DealCard';
import '../../styles/deals.css';

const FILTER_TABS = [
  { id: 'ALL', label: 'Tất cả ưu đãi' },
  { id: 'PERCENT', label: 'Giảm theo phần trăm (%)' },
  { id: 'FIXED', label: 'Giảm trực tiếp tiền mặt' },
];

export default function CurrentDeals() {
  const fetchDeals = useCallback(() => dealApi.getActiveDeals(), []);
  const { data, loading } = useFetch(fetchDeals);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const deals = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    return [];
  }, [data]);

  const filteredDeals = useMemo(() => {
    if (activeFilter === 'ALL') return deals;
    if (activeFilter === 'PERCENT') {
      return deals.filter(
        (d) => d.loaiGiamGia === 'PHAN_TRAM' || d.loaiGiamGia === 'Phần trăm'
      );
    }
    return deals.filter(
      (d) => d.loaiGiamGia !== 'PHAN_TRAM' && d.loaiGiamGia !== 'Phần trăm'
    );
  }, [deals, activeFilter]);

  if (loading) {
    return (
      <section className="dl-section" id="current-deals-section">
        <div className="dl-container">
          <div className="dl-loading">Đang tải các chương trình ưu đãi...</div>
        </div>
      </section>
    );
  }

  if (deals.length === 0) {
    return (
      <section className="dl-section" id="current-deals-section">
        <div className="dl-container">
          <div className="dl-empty-box">
            <h3>Hiện chưa có chương trình khuyến mãi nào đang mở</h3>
            <p>Bạn có thể khám phá toàn bộ danh sách tour đang mở bán trên hệ thống.</p>
            <Link to="/find-your-tour" className="dl-btn-navy">
              Xem Danh Sách Tour
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="dl-section" id="current-deals-section" aria-label="Ưu đãi hiện có">
      <div className="dl-container">
        <div className="dl-section-head">
          <div>
            <span className="dl-kicker">CHƯƠNG TRÌNH ĐANG DIỄN RA</span>
            <h2>Ưu Đãi Tour Trọn Gói Hiện Có</h2>
            <p>
              Khám phá các chương trình khuyến mãi giới hạn thời gian áp dụng cho nhiều hành trình đặc sắc.
            </p>
          </div>

          <div className="dl-filter-bar" role="tablist" aria-label="Lọc loại ưu đãi">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.id}
                className={`dl-filter-btn ${activeFilter === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="dl-grid">
          {filteredDeals.map((deal) => (
            <DealCard key={deal.maKhuyenMai} deal={deal} />
          ))}
        </div>
      </div>
    </section>
  );
}