import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/whyTravel.css';

const DIFFERENCES = [
  {
    code: '01',
    title: 'Hành Trình Trọn Gói Được Chăm Chút Tỉ Mỉ',
    description:
      'Từ lịch trình tham quan, phương tiện di chuyển đến chỗ lưu trú đều được sắp xếp khoa học để bạn tận hưởng chuyến đi trọn vẹn mà không tốn nhiều công sức chuẩn bị.',
  },
  {
    code: '02',
    title: 'Hướng Dẫn Viên & Đội Ngũ Đồng Hành Tận Tâm',
    description:
      'Đội ngũ am hiểu điểm đến luôn hỗ trợ chu đáo, chia sẻ câu chuyện văn hóa – lịch sử sinh động và giúp chuyến đi diễn ra suôn sẻ.',
  },
  {
    code: '03',
    title: 'Cân Bằng Giữa Khám Phá & Thời Gian Tự Do',
    description:
      'Mỗi hành trình kết hợp hài hòa giữa các điểm dừng chân tiêu biểu và khoảng thời gian riêng để bạn tự do dạo chơi, thưởng thức ẩm thực hoặc nghỉ ngơi.',
  },
  {
    code: '04',
    title: 'Trải Nghiệm Văn Hóa & Ẩm Thực Bản Địa',
    description:
      'Ưu tiên các hoạt động gắn liền với đời sống địa phương, giúp bạn cảm nhận chân thực nhịp sống và nét đặc trưng của từng vùng đất.',
  },
  {
    code: '05',
    title: 'Thông Tin Minh Bạch, Dễ Dàng Lựa Chọn',
    description:
      'Các tour, điểm đến và mức giá tham khảo được cập nhật từ hệ thống giúp bạn dễ dàng đối chiếu và chọn hành trình phù hợp nhất.',
  },
  {
    code: '06',
    title: 'Đa Dạng Phong Cách Cho Mọi Du Khách',
    description:
      'Từ hành trình khám phá kinh điển, nghỉ dưỡng thư thái đến du lịch nhóm nhỏ hay gia đình đa thế hệ, luôn có lựa chọn khớp với nhu cầu của bạn.',
  },
];

const SUBPAGES = [
  {
    to: '/why-collette/our-values',
    tag: 'GIÁ TRỊ CỐT LÕI',
    title: 'Giá Trị Cốt Lõi Của Chúng Tôi',
    desc: 'Khám phá những nguyên tắc định hướng cách chúng tôi thiết kế hành trình và phục vụ du khách.',
  },
  {
    to: '/why-collette/sustainable-travel',
    tag: 'DU LỊCH BỀN VỮNG',
    title: 'Du Lịch Bền Vững',
    desc: 'Cam kết đồng hành cùng cộng đồng địa phương, bảo tồn di sản và trân trọng môi trường tự nhiên.',
  },
  {
    to: '/why-collette/travel-company-history',
    tag: 'LỊCH SỬ HÌNH THÀNH',
    title: 'Lịch Sử & Hành Trình Phát Triển',
    desc: 'Nhìn lại chặng đường phát triển và những dấu mốc tạo nên uy tín của thương hiệu.',
  },
];

export default function WhyColletteOverview() {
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
        console.error('Lỗi tải dữ liệu Why Collette:', err);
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
    dbImages[0] ||
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?q=80&w=2000';

  const subpageCards = useMemo(() => {
    return SUBPAGES.map((item, idx) => ({
      ...item,
      image: dbImages[idx % Math.max(1, dbImages.length)] || heroImage,
    }));
  }, [dbImages, heroImage]);

  const showcaseTours = useMemo(() => {
    return tours.slice(0, 6).map((tour, idx) => ({
      id: tour.maTour ?? idx,
      to: tour.maTour ? `/tour/${tour.maTour}` : '/find-your-tour',
      image:
        tour.hinhAnhChinh ||
        dbImages[idx % Math.max(1, dbImages.length)] ||
        heroImage,
      title: tour.tenTour || `Hành trình ${idx + 1}`,
      destination: tour.diemDen || 'Điểm đến nổi bật',
      price:
        typeof tour.giaNguoiLon === 'number'
          ? `${tour.giaNguoiLon.toLocaleString('vi-VN')} đ`
          : 'Liên hệ',
    }));
  }, [tours, dbImages, heroImage]);

  return (
    <div className="wc-page">
      {/* 1. HERO BANNER */}
      <section
        className="wc-hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="wc-hero-overlay">
          <div className="container wc-hero-inner">
            <span className="wc-eyebrow">VÌ SAO CHỌN CHÚNG TÔI</span>
            <h1>Khác Biệt Tạo Nên Hành Trình Đáng Nhớ</h1>
            <p className="wc-hero-desc">
              Mỗi chuyến đi đều được xây dựng với sự chuẩn bị kỹ lưỡng, dịch vụ tận tâm và những trải nghiệm giàu cảm xúc để bạn an tâm khám phá thế giới.
            </p>
            <div className="wc-hero-actions">
              <Link to="/find-your-tour" className="wc-btn-primary">
                Khám Phá Danh Sách Tour
              </Link>
              <Link to="/why-collette/our-values" className="wc-btn-outline">
                Giá Trị Cốt Lõi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH THÔNG TIN NHANH */}
      <section className="wc-infobar">
        <div className="container wc-infobar-grid">
          <div className="wc-info-item">
            <span className="wc-info-label">TRẢI NGHIỆM TRỌN GÓI</span>
            <strong>Lịch trình rõ ràng, thuận tiện</strong>
            <span>Tối ưu thời gian di chuyển và tham quan</span>
          </div>
          <div className="wc-info-item">
            <span className="wc-info-label">PHONG CÁCH ĐA DẠNG</span>
            <strong>Phù hợp nhiều nhu cầu</strong>
            <span>Từ khám phá kinh điển đến nghỉ dưỡng, nhóm nhỏ</span>
          </div>
          <div className="wc-info-item">
            <span className="wc-info-label">DỮ LIỆU TRỰC TIẾP</span>
            <strong>{tours.length} tour đang hiển thị</strong>
            <span>Hình ảnh &amp; hành trình kết nối từ cơ sở dữ liệu</span>
          </div>
        </div>
      </section>

      {/* 3. ĐIỂM KHÁC BIỆT NỔI BẬT (LƯỚI 3 CỘT) */}
      <section className="wc-section">
        <div className="container">
          <div className="wc-section-head">
            <span className="wc-kicker">LỢI ÍCH KHI ĐỒNG HÀNH</span>
            <h2>Điều Gì Làm Nên Sự Khác Biệt?</h2>
            <p>
              Chúng tôi tập trung vào những chi tiết thực tế giúp chuyến đi của bạn nhẹ nhàng, trọn vẹn và giàu giá trị trải nghiệm.
            </p>
          </div>

          <div className="wc-diff-grid">
            {DIFFERENCES.map((item) => (
              <article key={item.code} className="wc-diff-card">
                <span className="wc-diff-code">{item.code}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CÁC MỤC CHUYÊN SÂU (ẢNH TỪ DATABASE) */}
      <section className="wc-section wc-section--soft">
        <div className="container">
          <div className="wc-section-head">
            <span className="wc-kicker">TÌM HIỂU SÂU HƠN</span>
            <h2>Nền Tảng &amp; Định Hướng Của Chúng Tôi</h2>
            <p>
              Khám phá thêm về giá trị cốt lõi, định hướng phát triển bền vững và chặng đường đồng hành cùng du khách.
            </p>
          </div>

          {loading ? (
            <div className="wc-loading">Đang tải hình ảnh từ cơ sở dữ liệu...</div>
          ) : (
            <div className="wc-pillars-grid">
              {subpageCards.map((card) => (
                <Link key={card.to} to={card.to} className="wc-pillar-card">
                  <div className="wc-pillar-img">
                    <img src={card.image} alt={card.title} loading="lazy" />
                  </div>
                  <div className="wc-pillar-body">
                    <span className="wc-pillar-tag">{card.tag}</span>
                    <h3>{card.title}</h3>
                    <p>{card.desc}</p>
                    <span className="wc-pillar-link">Xem chi tiết →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. GỢI Ý TOUR THỰC TẾ TỪ DATABASE */}
      {showcaseTours.length > 0 && (
        <section className="wc-section">
          <div className="container">
            <div className="wc-section-row">
              <div>
                <span className="wc-kicker">HÀNH TRÌNH NỔI BẬT</span>
                <h2>Các Tour Đang Có Trên Hệ Thống</h2>
              </div>
              <Link to="/find-your-tour" className="wc-view-all">
                Xem tất cả tour →
              </Link>
            </div>

            <div className="wc-tours-grid">
              {showcaseTours.map((tour) => (
                <Link key={tour.id} to={tour.to} className="wc-tour-card">
                  <div className="wc-tour-img">
                    <img src={tour.image} alt={tour.title} loading="lazy" />
                  </div>
                  <div className="wc-tour-body">
                    <span className="wc-tour-dest">{tour.destination}</span>
                    <h3>{tour.title}</h3>
                    <div className="wc-tour-price">Giá từ {tour.price}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. CTA CUỐI TRANG */}
      <section className="wc-cta-wrap">
        <div className="container wc-cta-box">
          <div>
            <h2>Sẵn Sàng Lên Kế Hoạch Cho Chuyến Đi Tiếp Theo?</h2>
            <p>
              Xem đầy đủ các hành trình, điểm đến và mức giá mới nhất để bắt đầu chuyến đi của bạn.
            </p>
          </div>
          <Link to="/find-your-tour" className="wc-btn-green">
            Tìm Tour Ngay
          </Link>
        </div>
      </section>
    </div>
  );
}