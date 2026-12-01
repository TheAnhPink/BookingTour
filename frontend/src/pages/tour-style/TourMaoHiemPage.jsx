import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/tourType4.css';

const PILLS = ['Sapa', 'Hà Giang', 'Quảng Bình', 'Đà Lạt', 'Ninh Bình'];
const ALL_PLACES = ['Hà Giang', 'Sapa', 'Quảng Bình', 'Đà Lạt', 'Ninh Bình', 'Mộc Châu', 'Tà Xùa', 'Cát Bà', 'Phú Yên', 'Nha Trang', 'Nepal', 'New Zealand'];
const EXPERTS = [{'name': 'Quốc Bảo H.', 'role': 'Điều Phối Tuyến Mạo Hiểm', 'bio': 'Xây dựng lịch trình phù hợp điều kiện địa hình, thời tiết và thể lực, chú trọng khâu chuẩn bị an toàn và hậu cần ngoài trời.', 'img': 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'}, {'name': 'Mai Phương T.', 'role': 'Hỗ Trợ Vận Hành Hành Trình', 'bio': 'Hướng dẫn du khách chuẩn bị trang phục, giày dép phù hợp cung đường và đồng hành xuyên suốt các chặng khám phá.', 'img': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}];
const EXPERIENCES = [{'title': 'Chinh phục cung đèo & núi đá', 'desc': 'Ngắm nhìn vực sâu, sườn núi trùng điệp và những cung đường uốn lượn ấn tượng vùng cao.', 'kw': 'Hà Giang', 'img': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80'}, {'title': 'Khám phá hệ thống hang động & thiên nhiên hoang sơ', 'desc': 'Trải nghiệm không gian địa chất kỳ thú, dòng suối ngầm và cánh rừng nguyên sinh đặc trưng.', 'kw': 'Quảng Bình', 'img': 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80'}, {'title': 'Hoạt động ngoài trời giữa cao nguyên', 'desc': 'Thử sức với các hoạt động vận động giữa rừng thông, thác nước và địa hình dốc thoải đặc sắc.', 'kw': 'Đà Lạt', 'img': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80'}, {'title': 'Chèo thuyền & băng qua thung lũng đá vôi', 'desc': 'Khám phá dòng nước uốn lượn quanh núi đá vôi và những thung lũng xanh mát.', 'kw': 'Ninh Bình', 'img': 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=80'}];

const REVIEWS = [
  {
    quote: 'Lịch trình được sắp xếp rõ ràng, xe đưa đón đúng giờ, nơi lưu trú sạch sẽ và hướng dẫn viên hỗ trợ chu đáo suốt chuyến đi.',
    author: 'Khách hàng tin cậy',
    date: '20/11/2026',
  },
  {
    quote: 'Thời gian tham quan và nghỉ ngơi hợp lý, trải nghiệm thực tế đúng như mô tả và dễ theo dõi thông tin tour.',
    author: 'Ngọc H.',
    date: '13/11/2026',
  },
  {
    quote: 'Thông tin hành trình và chi phí minh bạch, hỗ trợ nhanh khi cần giải đáp trước ngày khởi hành.',
    author: 'Quang M.',
    date: '11/11/2026',
  },
];

const MOMENTS = [
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=700&q=80',
];

const FAQS = [
  ['Thời điểm nào trong năm đẹp nhất để khởi hành?', 'Mỗi điểm đến và khu vực có nét đẹp riêng theo mùa. Du khách nên cân nhắc thời tiết, mùa cao điểm và lịch trình dự kiến để chọn thời điểm đi phù hợp nhất.'],
  ['Hành trình có phù hợp với gia đình và người lớn tuổi không?', 'Các chương trình có lịch trình rõ ràng, phương tiện thuận tiện và mức độ vận động được mô tả cụ thể để dễ dàng chọn hành trình phù hợp.'],
  ['Những trải nghiệm nào thường có trong chương trình?', 'Tùy từng hành trình, du khách có thể tham quan danh thắng, di tích, cảnh quan tự nhiên, làng nghề hoặc điểm đến đặc trưng và thưởng thức ẩm thực địa phương.'],
  ['Cần chuẩn bị giấy tờ gì khi tham gia tour?', 'Du khách cần chuẩn bị giấy tờ tùy thân hợp lệ theo quy định của điểm đến và phương tiện di chuyển để làm thủ tục lưu trú và check-in.'],
  ['Tiêu chuẩn lưu trú được bố trí như thế nào?', 'Nơi lưu trú được bố trí theo tiêu chuẩn đã nêu rõ trong thông tin từng tour, đảm bảo sạch sẽ và thuận tiện cho việc nghỉ ngơi, tham quan.'],
  ['Các bữa ăn trong hành trình được sắp xếp ra sao?', 'Các bữa ăn theo chương trình được liệt kê cụ thể trong lịch trình từng tour, kết hợp món ăn địa phương cùng thời gian tự do khám phá.'],
  ['Phương tiện di chuyển trong suốt chuyến đi gồm những gì?', 'Tùy tuyến điểm và thời lượng, hành trình có thể sử dụng xe du lịch, tàu hỏa, tàu thuyền hoặc máy bay theo đúng thông tin hiển thị trên tour.'],
  ['Chuyến đi có hướng dẫn viên đi cùng không?', 'Các tour thường có hướng dẫn viên hoặc trưởng đoàn hỗ trợ điều phối lịch trình, giới thiệu điểm đến và hỗ trợ du khách trong suốt chuyến đi.'],
  ['Trong chuyến đi có thời gian tự do không?', 'Nhiều lịch trình có bố trí thời gian nghỉ ngơi hoặc tự do dạo chơi, mua sắm và thưởng thức ẩm thực xen kẽ các điểm tham quan.'],
  ['Du khách được hỗ trợ như thế nào trước và trong chuyến đi?', 'Bạn có thể xem chi tiết lịch trình, giá vé, thời gian khởi hành và chính sách trên hệ thống hoặc liên hệ bộ phận hỗ trợ khi cần tư vấn.'],
  ['Chi phí và cách tính giá tour được áp dụng ra sao?', 'Giá tour hiển thị theo từng chương trình và có thể thay đổi theo đối tượng, thời điểm khởi hành hoặc ưu đãi hiện hành trên trang chi tiết tour.'],
  ['Cần chuẩn bị hành lý ra sao trước khi khởi hành?', 'Bạn nên chuẩn bị giấy tờ tùy thân, trang phục phù hợp thời tiết và điểm đến, giày dép thoải mái và kiểm tra dự báo thời tiết trước ngày đi.'],
];

const ALL_TOUR_TYPE_LINKS = [
  { label: 'Tour Trong Nước', to: '/loai-tour/tour-trong-nuoc' },
  { label: 'Tour Quốc Tế', to: '/loai-tour/tour-quoc-te' },
  { label: 'Tour Nghỉ Dưỡng', to: '/loai-tour/tour-nghi-duong' },
  { label: 'Tour Mạo Hiểm', to: '/loai-tour/tour-mao-hiem' },
  { label: 'Tour Văn Hóa - Di Sản', to: '/loai-tour/tour-van-hoa-di-san' },
  { label: 'Tour Sinh Thái - Khám Phá', to: '/loai-tour/tour-sinh-thai-kham-pha' },
  { label: 'Tour Hành Hương - Tâm Linh', to: '/loai-tour/tour-hanh-huong-tam-linh' },
];

export default function TourMaoHiemPage() {
  const [openFaq, setOpenFaq] = useState([]);
  const [tours, setTours] = useState([]);

  useEffect(() => {
    tourApi
      .getTours({ trang: 0, size: 200 })
      .then((res) => {
        const data = res?.data || {};
        const list = Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : [];
        const target = 'Tour Mạo Hiểm'.toLowerCase();
        const matched = list.filter((t) => {
          const loai = (t?.tenLoaiTour || t?.loaiTour || t?.tenLoai || '').toLowerCase();
          return loai === target;
        });
        setTours(matched.length > 0 ? matched : list);
      })
      .catch(() => setTours([]));
  }, []);

  const placeList = useMemo(() => {
    const set = new Set(ALL_PLACES);
    tours.forEach((t) => {
      const d = (t?.diemDen || '').trim();
      if (d) set.add(d);
    });
    return Array.from(set);
  }, [tours]);

  const featuredTours = useMemo(() => tours.slice(0, 4), [tours]);

  const toggleFaq = (idx) => {
    setOpenFaq((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const toggleAllFaq = () => {
    setOpenFaq(openFaq.length === FAQS.length ? [] : FAQS.map((_, idx) => idx));
  };

  const listUrl = `/find-your-tour?loaiTour=${encodeURIComponent('Tour Mạo Hiểm')}`;

  return (
    <div className="t4-page">
      <section className="t4-hero">
        <div className="t4-hero-overlay" />
        <div className="t4-container t4-hero-inner">
          <h1 className="t4-hero-title">Tour Mạo Hiểm & Trải Nghiệm Năng Động</h1>
          <p className="t4-hero-subtitle">Hành trình dành cho người thích vận động, địa hình mới và thử thách</p>
          <p className="t4-hero-copy">Khám phá các cung đường đèo núi, hang động, rừng xanh hoặc vùng biển rộng mở với những hoạt động ngoài trời sôi nổi và trải nghiệm đầy phấn khích.</p>
          <Link to={listUrl} className="t4-btn-primary">
            Xem Tour Mạo Hiểm
          </Link>
        </div>
      </section>

      <section className="t4-subnav-band" aria-label="Tour Mạo Hiểm - Đầu trang loại tour">
        <div className="t4-container t4-subnav-top">
          <span className="t4-kicker">Tour Mạo Hiểm - Loại tour</span>
          <h2 className="t4-subnav-heading">Khám phá Tour Mạo Hiểm</h2>
          <p className="t4-subnav-desc">Tìm hành trình tour mạo hiểm phù hợp cho bạn</p>
          <Link to={listUrl} className="t4-link-arrow">
            Xem tất cả Tour Mạo Hiểm
          </Link>
        </div>

        <nav className="t4-anchor-bar" aria-label="Mục lục Tour Mạo Hiểm">
          <div className="t4-container t4-anchor-list">
            <a href="#thong-tin-loai-tour">Thông tin Tour Mạo Hiểm</a>
            <a href="#kham-pha-diem-den">Khám phá điểm đến</a>
            <a href="#khoanh-khac-dac-biet">Khoảnh khắc đặc biệt</a>
            <a href="#danh-gia-tour">Đánh giá</a>
            <a href="#cau-hoi-thuong-gap">Câu hỏi thường gặp Tour Mạo Hiểm</a>
          </div>
        </nav>
      </section>

      <section id="thong-tin-loai-tour" className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Trước khi khởi hành: Tour Mạo Hiểm</h2>
          <div className="t4-kbyg-grid">
            <article className="t4-kbyg-card">
              <h3>Thời điểm đẹp nhất để đi tour mạo hiểm</h3>
              <p>
                Thời tiết và cảnh sắc thay đổi theo từng điểm đến và khu vực. Bạn nên chọn thời gian khởi hành phù hợp với điều kiện thời tiết, mùa cao điểm và trải nghiệm mong muốn.
              </p>
            </article>
            <article className="t4-kbyg-card">
              <h3>Nghi thức văn hóa và lưu ý tại điểm đến</h3>
              <p>
                Khi tham quan danh thắng, di tích, không gian cộng đồng hoặc điểm đến đặc thù, du khách nên tôn trọng phong tục địa phương, giữ gìn trật tự và tuân thủ hướng dẫn tại điểm.
              </p>
            </article>
            <article className="t4-kbyg-card">
              <h3>Sự đa dạng điểm đến và hành trình</h3>
              <p>
                Mỗi chặng hành trình mang một sắc thái riêng về cảnh quan, ẩm thực và nhịp trải nghiệm, giúp bạn dễ dàng chọn chuyến đi phù hợp với quỹ thời gian và sở thích.
              </p>
            </article>
          </div>
          
        </div>
      </section>

      <section id="kham-pha-diem-den" className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Khám phá điểm đến Tour Mạo Hiểm</h2>
          <p className="t4-section-lead">
            Khám phá các điểm đến tiêu biểu, ẩm thực, văn hóa và lịch trình thuộc tour mạo hiểm.
          </p>

          <div className="t4-pill-row">
            {PILLS.map((dest) => (
              <Link
                key={dest}
                to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Mạo Hiểm')}&tenTim=${encodeURIComponent(dest)}`}
                className="t4-pill-btn"
              >
                {dest}
              </Link>
            ))}
            <a href="#danh-sach-diem-den" className="t4-pill-btn t4-pill-secondary">
              Xem thêm
            </a>
          </div>

          <div id="danh-sach-diem-den" className="t4-place-grid">
            {placeList.map((dest) => (
              <Link
                key={dest}
                to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Mạo Hiểm')}&tenTim=${encodeURIComponent(dest)}`}
                className="t4-place-item"
              >
                {dest}
              </Link>
            ))}
          </div>

          <div className="t4-callout">
            <span>Muốn xem đầy đủ hành trình tour mạo hiểm?</span>
            <Link to={listUrl} className="t4-link-arrow">
              Mở trang danh sách tour
            </Link>
          </div>
        </div>
      </section>

     

    

      <section id="khoanh-khac-dac-biet" className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Những trải nghiệm khó quên trên Tour Mạo Hiểm</h2>
          <p className="t4-section-lead">
            Khám phá những điểm dừng chân nổi bật và trải nghiệm đặc sắc thuộc tour mạo hiểm.
          </p>

          <div className="t4-four-grid">
            {EXPERIENCES.map((item) => (
              <article key={item.title} className="t4-card-item">
                <div className="t4-card-img">
                  <img src={item.img} alt={item.title} loading="lazy" />
                </div>
                <div className="t4-card-content">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  <Link
                    to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Mạo Hiểm')}&tenTim=${encodeURIComponent(item.kw)}`}
                    className="t4-link-arrow"
                  >
                    Xem lịch trình
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="danh-gia-tour" className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Đánh giá từ du khách Tour Mạo Hiểm</h2>
          <p className="t4-section-lead">Xem phản hồi thực tế từ các chuyến đi đã trải nghiệm.</p>

          <div className="t4-reviews-grid">
            {REVIEWS.map((rev, idx) => (
              <article key={`${rev.author}-${idx}`} className="t4-review-card">
                <div className="t4-review-badge">Đánh giá tour • Tour Mạo Hiểm</div>
                <p className="t4-review-quote">“{rev.quote}”</p>
                <div className="t4-review-meta">
                  <strong>{rev.author}</strong>
                  <span>Tour Mạo Hiểm</span>
                  <time>{rev.date}</time>
                </div>
              </article>
            ))}
          </div>

          <div className="t4-rating-summary">
            <div className="t4-rating-main">
              <strong>Hành trình tour mạo hiểm đa dạng</strong>
              <span>Lọc trực tiếp theo điểm đến, mức giá và thời lượng trên trang danh sách tour</span>
            </div>
            <Link to={listUrl} className="t4-link-arrow">
              Xem tất cả tour
            </Link>
          </div>
        </div>
      </section>

      <section className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Tìm tour mạo hiểm lý tưởng dành cho bạn</h2>

          <div className="t4-four-grid">
            {featuredTours.map((tour) => (
              <article key={tour.maTour} className="t4-card-item">
                <div className="t4-card-img">
                  <img
                    src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                    alt={tour.tenTour}
                    loading="lazy"
                  />
                </div>
                <div className="t4-card-content">
                  <h3>{tour.tenTour}</h3>
                  <p>
                    {tour.diemDen ? `Điểm đến: ${tour.diemDen}. ` : ''}
                    {typeof tour.giaNguoiLon === 'number'
                      ? `Giá từ ${tour.giaNguoiLon.toLocaleString('vi-VN')} đ.`
                      : 'Khám phá lịch trình chi tiết và thời gian khởi hành.'}
                  </p>
                  <Link to={`/tour/${tour.maTour}`} className="t4-link-arrow">
                    Xem chi tiết tour
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="t4-section">
        <div className="t4-container">
          <h2 className="t4-section-title">Những khoảnh khắc đẹp nhất trên Tour Mạo Hiểm</h2>
          <p className="t4-section-lead">
            Con người thật, hành trình thật. Xem những hình ảnh nổi bật từ các chuyến đi.
          </p>

          <div className="t4-moments-grid">
            {MOMENTS.map((src, idx) => (
              <div key={src} className="t4-moment-thumb">
                <img src={src} alt={`Khoảnh khắc ${idx + 1}`} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cau-hoi-thuong-gap" className="t4-section">
        <div className="t4-container">
          <div className="t4-faq-header">
            <h2 className="t4-section-title">Câu hỏi thường gặp Tour Mạo Hiểm</h2>
            <button type="button" className="t4-expand-all-btn" onClick={toggleAllFaq}>
              {openFaq.length === FAQS.length ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
            </button>
          </div>

          <div className="t4-faq-list">
            {FAQS.map(([q, a], idx) => {
              const isOpen = openFaq.includes(idx);
              return (
                <div key={q} className={`t4-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="t4-faq-trigger"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{q}</span>
                    <span className="t4-faq-icon">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="t4-faq-panel">
                      <p>{a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="t4-section t4-other-section">
        <div className="t4-container">
          <div className="t4-group">
            <h3>Các loại tour khác</h3>
            <div className="t4-inline-links">
              {ALL_TOUR_TYPE_LINKS.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}