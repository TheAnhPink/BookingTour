import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/travelStyle.css';

const SUSTAINABILITY_PILLARS = [
  {
    code: '01',
    title: 'Đồng Hành Cùng Cộng Đồng Địa Phương',
    subtitle: 'Lan tỏa giá trị kinh tế và văn hóa đến người dân bản địa',
    description:
      'Mỗi hành trình đều hướng đến việc kết nối du khách với đời sống thực tế tại địa phương, ưu tiên các dịch vụ, làng nghề và điểm dừng chân mang lại lợi ích thiết thực cho cộng đồng sở tại.',
    highlights: [
      'Khuyến khích trải nghiệm ẩm thực, thủ công và văn hóa bản địa',
      'Tôn trọng phong tục tập quán và nhịp sống của cư dân địa phương',
      'Góp phần gìn giữ bản sắc vùng miền qua từng chuyến đi',
    ],
  },
  {
    code: '02',
    title: 'Trân Trọng Thiên Nhiên & Bảo Tồn Di Sản',
    subtitle: 'Giảm tác động môi trường và nâng cao ý thức du lịch có trách nhiệm',
    description:
      'Du lịch bền vững bắt đầu từ những hành động nhỏ mỗi ngày: giữ gìn cảnh quan thiên nhiên, hạn chế lãng phí và nâng cao nhận thức bảo vệ di sản cho thế hệ mai sau.',
    highlights: [
      'Nâng cao ý thức giữ vệ sinh và bảo vệ cảnh quan tại điểm đến',
      'Ưu tiên các hành trình tham quan hài hòa với thiên nhiên',
      'Khuyến khích thói quen di chuyển và tiêu dùng có trách nhiệm',
    ],
  },
  {
    code: '03',
    title: 'Tối Ưu Lịch Trình & Tính Minh Bạch',
    subtitle: 'Hành trình khoa học, rõ ràng thông tin và trải nghiệm lâu dài',
    description:
      'Chúng tôi xây dựng hành trình cân đối giữa điểm đến và thời gian di chuyển, đồng thời cập nhật thông tin tour minh bạch từ hệ thống để du khách dễ dàng lựa chọn.',
    highlights: [
      'Lịch trình thiết kế hợp lý, hạn chế di chuyển rời rạc kém hiệu quả',
      'Thông tin điểm đến, hành trình và giá tham khảo rõ ràng',
      'Hướng tới giá trị trải nghiệm bền vững thay vì chạy theo số lượng',
    ],
  },
];

const COMMITMENT_ITEMS = [
  {
    badge: 'CỘNG ĐỒNG',
    title: 'Trải Nghiệm Chân Thực Từ Người Bản Địa',
    desc: 'Lắng nghe câu chuyện văn hóa và thưởng thức đặc sản địa phương giúp chuyến đi thêm sâu sắc và gắn kết.',
  },
  {
    badge: 'MÔI TRƯỜNG',
    title: 'Giữ Gìn Cảnh Quan Xanh & Sạch',
    desc: 'Mỗi du khách cùng chung tay bảo vệ vẻ đẹp tự nhiên tại các danh thắng và khu du lịch.',
  },
  {
    badge: 'DI SẢN',
    title: 'Trân Trọng Lịch Sử & Kiến Trúc',
    desc: 'Tham quan có ý thức giúp bảo tồn lâu dài các công trình văn hóa và giá trị truyền thống.',
  },
];

export default function SustainableTravel() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    tourApi
      .getTours({ trang: 0, size: 9 })
      .then((res) => {
        if (!active) return;
        const data = res?.data || {};
        const list = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setTours(list);
      })
      .catch((err) => {
        console.error('Lỗi tải dữ liệu ảnh cho Sustainable Travel:', err);
        if (active) setTours([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const dbImages = useMemo(() => {
    return tours
      .map((tour) => tour?.hinhAnhChinh)
      .filter((img) => typeof img === 'string' && img.trim() !== '');
  }, [tours]);

  const heroImage =
    dbImages[dbImages.length - 1] ||
    dbImages[1] ||
    dbImages[0] ||
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2000';

  const pillarPool = useMemo(() => {
    if (dbImages.length > 1) {
      const withoutHero = dbImages.filter((img) => img !== heroImage);
      return withoutHero.length > 0 ? withoutHero : dbImages;
    }
    return dbImages;
  }, [dbImages, heroImage]);

  const pillarCards = useMemo(() => {
    return SUSTAINABILITY_PILLARS.map((item, idx) => ({
      ...item,
      image: pillarPool[idx % Math.max(1, pillarPool.length)] || heroImage,
      sampleTour: tours[idx % Math.max(1, tours.length)] || null,
    }));
  }, [pillarPool, heroImage, tours]);

  const momentCards = useMemo(() => {
    return [...tours]
      .reverse()
      .slice(0, 6)
      .map((tour, idx) => ({
        id: tour.maTour ?? idx,
        to: tour.maTour ? `/tour/${tour.maTour}` : '/find-your-tour',
        image:
          tour.hinhAnhChinh ||
          dbImages[(idx + 2) % Math.max(1, dbImages.length)] ||
          heroImage,
        title: tour.tenTour || `Hành trình bền vững ${idx + 1}`,
        destination: tour.diemDen || 'Điểm đến nổi bật',
      }));
  }, [tours, dbImages, heroImage]);

  return (
    <div className="st-page">
      {/* 1. HERO BANNER */}
      <section
        className="st-hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="st-hero-overlay">
          <div className="container st-hero-inner">
            <span className="st-eyebrow">VÌ SAO CHỌN CHÚNG TÔI • DU LỊCH BỀN VỮNG</span>
            <h1>Du Lịch Bền Vững &amp; Có Trách Nhiệm</h1>
            <p className="st-hero-desc">
              Khám phá thế giới đi đôi với việc trân trọng thiên nhiên, gìn giữ văn hóa bản địa và mang lại giá trị tích cực lâu dài cho cộng đồng.
            </p>
            <div className="st-hero-actions">
              <Link to="/find-your-tour" className="st-btn-primary">
                Khám Phá Các Tour
              </Link>
              <Link to="/why-collette/our-values" className="st-btn-secondary">
                Xem Giá Trị Cốt Lõi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH THÔNG TIN NHANH */}
      <section className="st-infobar">
        <div className="container st-infobar-grid">
          <div className="st-info-item">
            <span className="st-info-label">TẦM NHÌN BỀN VỮNG</span>
            <strong>Du lịch có trách nhiệm</strong>
            <span>Hài hòa giữa trải nghiệm khám phá và bảo tồn</span>
          </div>
          <div className="st-info-item">
            <span className="st-info-label">TRỌNG TÂM ĐỒNG HÀNH</span>
            <strong>Cộng đồng &amp; Bản sắc</strong>
            <span>Tôn trọng văn hóa và đời sống địa phương</span>
          </div>
          <div className="st-info-item">
            <span className="st-info-label">DỮ LIỆU HỆ THỐNG</span>
            <strong>{tours.length} hành trình đang hiển thị</strong>
            <span>Hình ảnh &amp; thông tin lấy trực tiếp từ cơ sở dữ liệu</span>
          </div>
        </div>
      </section>

      {/* 3. CÁC TRỤ CỘT DU LỊCH BỀN VỮNG (ẢNH TỪ DATABASE) */}
      <section className="st-section">
        <div className="container">
          <div className="st-section-head">
            <span className="st-kicker">ĐỊNH HƯỚNG PHÁT TRIỂN</span>
            <h2>3 Trụ Cột Của Du Lịch Bền Vững</h2>
            <p>
              Chúng tôi hướng tới những chuyến đi chất lượng, tôn trọng điểm đến và tạo ra tác động tích cực cho cả du khách lẫn cộng đồng địa phương.
            </p>
          </div>

          {loading ? (
            <div className="st-loading">Đang tải hình ảnh từ cơ sở dữ liệu...</div>
          ) : (
            <div className="st-pillars-list">
              {pillarCards.map((item, idx) => (
                <article
                  key={item.code}
                  className={`st-pillar-row ${idx % 2 === 1 ? 'is-reverse' : ''}`}
                >
                  <div className="st-pillar-media">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    <span className="st-pillar-badge">Trụ cột {item.code}</span>
                  </div>

                  <div className="st-pillar-content">
                    <span className="st-pillar-sub">{item.subtitle}</span>
                    <h3>{item.title}</h3>
                    <p className="st-pillar-desc">{item.description}</p>

                    <ul className="st-pillar-points">
                      {item.highlights.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>

                    {item.sampleTour && (
                      <div className="st-pillar-ref">
                        <span>Tour minh họa từ hệ thống: </span>
                        <Link to={`/tour/${item.sampleTour.maTour}`}>
                          {item.sampleTour.tenTour}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. CAM KẾT THỰC TẾ TRONG TỪNG CHUYẾN ĐI */}
      <section className="st-section st-section--soft">
        <div className="container">
          <div className="st-section-head">
            <span className="st-kicker">CAM KẾT HÀNH ĐỘNG</span>
            <h2>Cách Chúng Tôi Thực Hiện Mỗi Ngày</h2>
            <p>
              Những nguyên tắc đơn giản nhưng nhất quán giúp mỗi chuyến đi trở nên ý nghĩa và bền vững hơn.
            </p>
          </div>

          <div className="st-commit-grid">
            {COMMITMENT_ITEMS.map((c, idx) => (
              <div key={idx} className="st-commit-card">
                <span className="st-commit-badge">{c.badge}</span>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. KHOẢNH KHẮC ĐIỂM ĐẾN TỪ DATABASE */}
      {momentCards.length > 0 && (
        <section className="st-section">
          <div className="container">
            <div className="st-section-head">
              <span className="st-kicker">HÌNH ẢNH TỪ CƠ SỞ DỮ LIỆU</span>
              <h2>Khoảnh Khắc Trên Các Hành Trình</h2>
              <p>
                Hình ảnh thực tế lấy trực tiếp từ các tour đang lưu trong cơ sở dữ liệu.
              </p>
            </div>

            <div className="st-gallery-grid">
              {momentCards.map((m) => (
                <Link key={m.id} to={m.to} className="st-gallery-card">
                  <div className="st-gallery-img">
                    <img src={m.image} alt={m.title} loading="lazy" />
                  </div>
                  <div className="st-gallery-body">
                    <span className="st-gallery-dest">{m.destination}</span>
                    <h4>{m.title}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. CTA CUỐI TRANG */}
      <section className="st-cta-wrap">
        <div className="container st-cta-box">
          <div>
            <h2>Đồng Hành Cùng Những Chuyến Đi Ý Nghĩa</h2>
            <p>
              Khám phá danh sách tour hiện có và chọn hành trình phù hợp với kế hoạch của bạn.
            </p>
          </div>
          <Link to="/find-your-tour" className="st-btn-green">
            Xem Danh Sách Tour
          </Link>
        </div>
      </section>
    </div>
  );
}