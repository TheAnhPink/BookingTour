import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/whyTravel.css';

const CORE_VALUES = [
  {
    code: '01',
    title: 'Lấy Du Khách Làm Trung Tâm',
    subtitle: 'Tận tâm từ khâu lên kế hoạch đến từng chặng hành trình',
    description:
      'Mỗi hành trình đều được chăm chút để du khách cảm thấy an tâm, thoải mái và được lắng nghe, từ tư vấn lịch trình, lưu trú cho đến hỗ trợ xuyên suốt chuyến đi.',
    highlights: [
      'Lịch trình rõ ràng, minh bạch và cân đối thời gian nghỉ ngơi',
      'Đội ngũ hướng dẫn viên và tư vấn đồng hành tận tình',
      'Chú trọng sự an toàn và tiện nghi trong từng điểm dừng chân',
    ],
  },
  {
    code: '02',
    title: 'Tôn Trọng Văn Hóa & Cộng Đồng Bản Địa',
    subtitle: 'Trải nghiệm chân thực gắn liền với gìn giữ giá trị địa phương',
    description:
      'Chúng tôi khuyến khích những chuyến đi có trách nhiệm, trân trọng phong tục, di sản văn hóa, ẩm thực và đời sống cộng đồng tại mỗi vùng đất đặt chân tới.',
    highlights: [
      'Ưu tiên trải nghiệm văn hóa, làng nghề và ẩm thực địa phương',
      'Ứng xử văn minh, tôn trọng di sản và môi trường tự nhiên',
      'Lan tỏa giá trị tích cực cho cộng đồng sở tại',
    ],
  },
  {
    code: '03',
    title: 'Chất Lượng & Sự Minh Bạch',
    subtitle: 'Cam kết đồng nhất về dịch vụ, thông tin và trải nghiệm',
    description:
      'Mọi thông tin về hành trình, điểm đến và mức giá đều được thể hiện rõ ràng từ hệ thống dữ liệu để du khách dễ dàng so sánh và lựa chọn chuyến đi phù hợp nhất.',
    highlights: [
      'Dữ liệu tour, điểm đến và giá tham khảo cập nhật trực tiếp từ hệ thống',
      'Chọn lọc điểm đến đặc sắc, khách sạn thuận tiện và dịch vụ ổn định',
      'Không ngừng cải tiến trải nghiệm dựa trên phản hồi thực tế',
    ],
  },
  {
    code: '04',
    title: 'Kết Nối & Lan Tỏa Niềm Vui Khám Phá',
    subtitle: 'Biến mỗi chuyến đi thành kỷ niệm đáng nhớ',
    description:
      'Du lịch không chỉ là di chuyển qua những địa danh nổi tiếng, mà còn là cơ hội mở rộng góc nhìn, kết nối con người và lưu giữ những khoảnh khắc trọn vẹn.',
    highlights: [
      'Hành trình phù hợp cho cá nhân, gia đình và nhóm bạn',
      'Kết hợp hài hòa giữa khám phá điểm mới và thư giãn',
      'Tạo nên những câu chuyện và kỷ niệm bền lâu sau chuyến đi',
    ],
  },
];

export default function OurValues() {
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
        console.error('Lỗi tải dữ liệu ảnh cho Our Values:', err);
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

  const valueCards = useMemo(() => {
    return CORE_VALUES.map((item, idx) => ({
      ...item,
      image: dbImages[idx % dbImages.length] || heroImage,
      sampleTour: tours[idx % Math.max(1, tours.length)] || null,
    }));
  }, [dbImages, heroImage, tours]);

  const galleryItems = useMemo(() => {
    return tours.slice(0, 6).map((tour, idx) => ({
      id: tour.maTour ?? idx,
      to: tour.maTour ? `/tour/${tour.maTour}` : '/find-your-tour',
      image: tour.hinhAnhChinh || dbImages[idx % Math.max(1, dbImages.length)] || heroImage,
      title: tour.tenTour || `Hành trình ${idx + 1}`,
      destination: tour.diemDen || 'Điểm đến nổi bật',
    }));
  }, [tours, dbImages, heroImage]);

  return (
    <div className="ov-page">
      {/* 1. HERO BANNER */}
      <section
        className="ov-hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="ov-hero-overlay">
          <div className="container ov-hero-inner">
            <span className="ov-eyebrow">VỀ CHÚNG TÔI • GIÁ TRỊ CỐT LÕI</span>
            <h1>Giá Trị Cốt Lõi Của Chúng Tôi</h1>
            <p className="ov-hero-desc">
              Những nguyên tắc định hướng mọi hành trình chúng tôi xây dựng — đặt trải nghiệm của du khách, sự trân trọng văn hóa bản địa và chất lượng dịch vụ lên hàng đầu.
            </p>
            <div className="ov-hero-actions">
              <Link to="/find-your-tour" className="ov-btn-primary">
                Khám Phá Các Tour
              </Link>
              <Link to="/why-collette" className="ov-btn-secondary">
                Tìm Hiểu Thêm Về Chúng Tôi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH TỔNG QUAN NHANH */}
      <section className="ov-summary-bar">
        <div className="container ov-summary-grid">
          <div className="ov-summary-item">
            <span className="ov-summary-label">KIM CHỈ NAM</span>
            <strong>Tận tâm &amp; Minh bạch</strong>
            <span>Đồng hành chu đáo ở mọi giai đoạn chuyến đi</span>
          </div>
          <div className="ov-summary-item">
            <span className="ov-summary-label">ĐỊNH HƯỚNG TRẢI NGHIỆM</span>
            <strong>Văn hóa &amp; Kết nối</strong>
            <span>Khám phá sâu sắc và tôn trọng bản sắc địa phương</span>
          </div>
          <div className="ov-summary-item">
            <span className="ov-summary-label">DỮ LIỆU HỆ THỐNG</span>
            <strong>{tours.length} hành trình đang hiển thị</strong>
            <span>Hình ảnh &amp; thông tin kết nối trực tiếp từ cơ sở dữ liệu</span>
          </div>
        </div>
      </section>

      {/* 3. DANH SÁCH 4 GIÁ TRỊ CỐT LÕI (KÈM ẢNH TỪ DATABASE) */}
      <section className="ov-values-section">
        <div className="container">
          <div className="ov-section-head">
            <span className="ov-kicker">NGUYÊN TẮC HOẠT ĐỘNG</span>
            <h2>4 Giá Trị Định Hình Từng Chuyến Đi</h2>
            <p>
              Mỗi giá trị cốt lõi đều được thể hiện qua cách thiết kế lịch trình, lựa chọn điểm đến và đồng hành cùng du khách trên thực tế.
            </p>
          </div>

          {loading ? (
            <div className="ov-loading">Đang tải hình ảnh và dữ liệu từ cơ sở dữ liệu...</div>
          ) : (
            <div className="ov-values-list">
              {valueCards.map((val, index) => (
                <article
                  key={val.code}
                  className={`ov-value-row ${index % 2 === 1 ? 'is-reverse' : ''}`}
                >
                  <div className="ov-value-media">
                    <img
                      src={val.image}
                      alt={val.title}
                      loading="lazy"
                    />
                    <span className="ov-value-badge">Giá trị {val.code}</span>
                  </div>

                  <div className="ov-value-content">
                    <span className="ov-value-sub">{val.subtitle}</span>
                    <h3>{val.title}</h3>
                    <p className="ov-value-desc">{val.description}</p>

                    <ul className="ov-value-points">
                      {val.highlights.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>

                    
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. HÌNH ẢNH THỰC TẾ TỪ CÁC TOUR TRONG DATABASE */}
      {galleryItems.length > 0 && (
        <section className="ov-gallery-section">
          <div className="container">
            <div className="ov-section-head">
              <span className="ov-kicker">HÌNH ẢNH TỪ CƠ SỞ DỮ LIỆU</span>
              <h2>Những Điểm Đến Gắn Liền Với Giá Trị Của Chúng Tôi</h2>
              <p>
                Hình ảnh được lấy trực tiếp từ các tour đang có trong hệ thống để bạn xem trước hành trình thực tế.
              </p>
            </div>

            <div className="ov-gallery-grid">
              {galleryItems.map((item) => (
                <Link key={item.id} to={item.to} className="ov-gallery-card">
                  <div className="ov-gallery-img-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
                  </div>
                  <div className="ov-gallery-info">
                    <span className="ov-gallery-dest">{item.destination}</span>
                    <h4>{item.title}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. CTA CUỐI TRANG */}
      <section className="ov-cta-section">
        <div className="container ov-cta-box">
          <div>
            <h3>Bắt Đầu Hành Trình Khám Phá Của Bạn</h3>
            <p>
              Xem toàn bộ danh sách tour hiện có, so sánh điểm đến và chọn hành trình phù hợp nhất cho bạn.
            </p>
          </div>
          <Link to="/find-your-tour" className="ov-btn-green">
            Tìm Tour Ngay
          </Link>
        </div>
      </section>
    </div>
  );
}