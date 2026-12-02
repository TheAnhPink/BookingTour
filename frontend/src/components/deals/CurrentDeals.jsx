import { useState, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const maKhuyenMaiParam = searchParams.get('maKhuyenMai') || '';
  const queryParam = (searchParams.get('q') || '').trim().toLowerCase();

  const fetchDeals = useCallback(() => dealApi.getActiveDeals(), []);
  const { data, loading } = useFetch(fetchDeals, ['activeDeals']);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const deals = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    return [];
  }, [data]);

  const filteredDeals = useMemo(() => {
    let list = deals;
    if (maKhuyenMaiParam) {
      const matched = list.filter((d) => String(d.maKhuyenMai) === String(maKhuyenMaiParam));
      if (matched.length > 0) return matched;
    }
    if (queryParam) {
      list = list.filter(
        (d) =>
          (d.tenChuongTrinh || '').toLowerCase().includes(queryParam) ||
          (d.moTa || '').toLowerCase().includes(queryParam)
      );
    }
    if (activeFilter === 'ALL') return list;
    if (activeFilter === 'PERCENT') {
      return list.filter(
        (d) => d.loaiGiamGia === 'PHAN_TRAM' || d.loaiGiamGia === 'Phần trăm'
      );
    }
    return list.filter(
      (d) => d.loaiGiamGia !== 'PHAN_TRAM' && d.loaiGiamGia !== 'Phần trăm'
    );
  }, [deals, activeFilter, maKhuyenMaiParam, queryParam]);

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
            {(maKhuyenMaiParam || queryParam) && (
              <button
                type="button"
                className="dl-filter-btn"
                onClick={() => setSearchParams({})}
              >
                Xem tất cả ưu đãi
              </button>
            )}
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