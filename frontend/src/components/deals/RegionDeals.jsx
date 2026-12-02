import { useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dealApi } from '../../api/deals/dealApi';
import useFetch from '../../hooks/useFetch';
import '../../styles/deals.css';

function getDealCategory(deal) {
  if (deal.loaiGiamGia === 'PHAN_TRAM' || deal.loaiGiamGia === 'Phần trăm') {
    return {
      key: 'PERCENT',
      name: 'Ưu Đãi Giảm Theo Phần Trăm',
      desc: 'Tiết kiệm linh hoạt theo tỷ lệ phần trăm trên giá tour trọn gói.',
      badge: 'GIẢM THEO %',
    };
  }

  const amount = Number(deal.giaTriGiam) || 0;
  if (amount <= 300000) {
    return {
      key: 'UNDER_300K',
      name: 'Ưu Đãi Tiết Kiệm Nhanh (Đến 300.000 đ)',
      desc: 'Giảm trực tiếp chi phí đặt chỗ cho các hành trình ngắn ngày và khởi hành sớm.',
      badge: 'ĐẾN 300K',
    };
  }

  return {
    key: 'OVER_300K',
    name: 'Ưu Đãi Giá Trị Cao (Trên 300.000 đ)',
    desc: 'Mức giảm tiền mặt hấp dẫn dành cho các tour dài ngày và hành trình cao cấp.',
    badge: 'TRÊN 300K',
  };
}

export default function RegionDeals() {
  const fetchDeals = useCallback(() => dealApi.getActiveDeals(), []);
  const { data, loading } = useFetch(fetchDeals, ['activeDeals']);

  const categories = useMemo(() => {
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.content)
      ? data.content
      : [];

    const map = new Map();
    list.forEach((deal) => {
      const cat = getDealCategory(deal);
      if (!map.has(cat.key)) {
        map.set(cat.key, { ...cat, count: 0 });
      }
      map.get(cat.key).count += 1;
    });

    return Array.from(map.values());
  }, [data]);

  if (loading || categories.length === 0) {
    return null;
  }

  return (
    <section className="dl-section dl-section--soft" aria-label="Ưu đãi theo hạng mục">
      <div className="dl-container">
        <div className="dl-section-head">
          <div>
            <span className="dl-kicker">PHÂN NHÓM KHUYẾN MÃI</span>
            <h2>Ưu Đãi Theo Hạng Mục Tiết Kiệm</h2>
            <p>
              Với nhiều hành trình phong phú khắp các điểm đến, luôn có mức ưu đãi phù hợp cho kế hoạch du lịch của bạn.
            </p>
          </div>
          <Link to="/find-your-tour" className="dl-text-link">
            Khám phá tất cả tour →
          </Link>
        </div>

        <div className="dl-cat-grid">
          {categories.map((cat) => (
            <article key={cat.key} className="dl-cat-card">
              <div className="dl-cat-top">
                <span className="dl-cat-badge">{cat.badge}</span>
                <span className="dl-cat-count">{cat.count} ưu đãi</span>
              </div>
              <h3>{cat.name}</h3>
              <p>{cat.desc}</p>
              <a href="#current-deals-section" className="dl-cat-link">
                Xem danh sách ưu đãi ↑
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}