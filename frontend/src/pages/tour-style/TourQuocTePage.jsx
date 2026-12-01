import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { tourApi } from '../../api/tour/tourApi';
import '../../styles/tourQuocTe.css';

const PILLS = ['Tokyo', 'Seoul', 'Bangkok', 'Singapore', 'Paris'];
const ALL_PLACES = ['Tokyo', 'Kyoto', 'Osaka', 'Seoul', 'Busan', 'Bangkok', 'Singapore', 'Đài Bắc', 'Paris', 'Thụy Sĩ', 'Úc', 'Mỹ'];
const EXPERTS = [{'name': 'Gia Huy L.', 'role': 'Chuyên Viên Tuyến Quốc Tế', 'bio': 'Tối ưu các chặng kết nối quốc tế, thời gian di chuyển giữa các thành phố và lịch tham quan phù hợp nhịp sinh hoạt của đoàn.', 'img': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80'}, {'name': 'Bảo Ngọc V.', 'role': 'Trưởng Đoàn Quốc Tế', 'bio': 'Hỗ trợ du khách trong suốt hành trình nước ngoài, từ khâu làm thủ tục, di chuyển đến gợi ý ẩm thực và mua sắm địa phương.', 'img': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'}];
const EXPERIENCES = [{'title': 'Giao thoa truyền thống & hiện đại tại Tokyo', 'desc': 'Khám phá khu phố cổ, đền đài yên bình cùng những khu phố hiện đại và ẩm thực Nhật Bản đặc sắc.', 'kw': 'Tokyo', 'img': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80'}, {'title': 'Dạo bước qua cung điện & phố cổ Seoul', 'desc': 'Tìm hiểu nét văn hóa lâu đời, ẩm thực đường phố sôi động và cảnh quan đặc trưng của Hàn Quốc.', 'kw': 'Seoul', 'img': 'https://images.unsplash.com/photo-1538485399081-7c897774deab?auto=format&fit=crop&w=900&q=80'}, {'title': 'Khám phá đảo quốc xanh Singapore', 'desc': 'Tham quan các công trình biểu tượng, khu vườn đô thị và không gian ẩm thực đa văn hóa.', 'kw': 'Singapore', 'img': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80'}, {'title': 'Hành trình châu Âu cổ kính', 'desc': 'Chiêm ngưỡng kiến trúc lâu đời, quảng trường lịch sử và nhịp sống thanh bình tại các thành phố châu Âu.', 'kw': 'Paris', 'img': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80'}];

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

export default function TourQuocTePage() {
  const [openFaq, setOpenFaq] = useState([]);
  const [tours, setTours] = useState([]);

  useEffect(() => {
    tourApi
      .getTours({ trang: 0, size: 200 })
      .then((res) => {
        const data = res?.data || {};
        const list = Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : [];
        const target = 'Tour Quốc Tế'.toLowerCase();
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

  const listUrl = `/find-your-tour?loaiTour=${encodeURIComponent('Tour Quốc Tế')}`;

  return (
    <div className="t2-page">
      <section className="t2-hero">
        <div className="t2-hero-overlay" />
        <div className="t2-container t2-hero-inner">
          <h1 className="t2-hero-title">Tour Quốc Tế</h1>
          <p className="t2-hero-subtitle">Khám phá các điểm đến nước ngoài với lịch trình rõ ràng</p>
          <p className="t2-hero-copy">Trải nghiệm các hành trình quốc tế được sắp xếp sẵn chặng bay, lưu trú, tham quan và hướng dẫn hỗ trợ để bạn yên tâm khám phá nhiều nền văn hóa mới.</p>
          <Link to={listUrl} className="t2-btn-primary">
            Xem Tour Quốc Tế
          </Link>
        </div>
      </section>

      <section className="t2-subnav-band" aria-label="Tour Quốc Tế - Đầu trang loại tour">
        <div className="t2-container t2-subnav-top">
          <span className="t2-kicker">Tour Quốc Tế - Loại tour</span>
          <h2 className="t2-subnav-heading">Khám phá Tour Quốc Tế</h2>
          <p className="t2-subnav-desc">Tìm hành trình tour quốc tế phù hợp cho bạn</p>
          <Link to={listUrl} className="t2-link-arrow">
            Xem tất cả Tour Quốc Tế
          </Link>
        </div>

        <nav className="t2-anchor-bar" aria-label="Mục lục Tour Quốc Tế">
          <div className="t2-container t2-anchor-list">
            <a href="#thong-tin-loai-tour">Thông tin Tour Quốc Tế</a>
            <a href="#kham-pha-diem-den">Khám phá điểm đến</a>
            <a href="#khoanh-khac-dac-biet">Khoảnh khắc đặc biệt</a>
            <a href="#danh-gia-tour">Đánh giá</a>
            <a href="#cau-hoi-thuong-gap">Câu hỏi thường gặp Tour Quốc Tế</a>
          </div>
        </nav>
      </section>

      <section id="thong-tin-loai-tour" className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Trước khi khởi hành: Tour Quốc Tế</h2>
          <div className="t2-kbyg-grid">
            <article className="t2-kbyg-card">
              <h3>Thời điểm đẹp nhất để đi tour quốc tế</h3>
              <p>
                Thời tiết và cảnh sắc thay đổi theo từng điểm đến và khu vực. Bạn nên chọn thời gian khởi hành phù hợp với điều kiện thời tiết, mùa cao điểm và trải nghiệm mong muốn.
              </p>
            </article>
            <article className="t2-kbyg-card">
              <h3>Nghi thức văn hóa và lưu ý tại điểm đến</h3>
              <p>
                Khi tham quan danh thắng, di tích, không gian cộng đồng hoặc điểm đến đặc thù, du khách nên tôn trọng phong tục địa phương, giữ gìn trật tự và tuân thủ hướng dẫn tại điểm.
              </p>
            </article>
            <article className="t2-kbyg-card">
              <h3>Sự đa dạng điểm đến và hành trình</h3>
              <p>
                Mỗi chặng hành trình mang một sắc thái riêng về cảnh quan, ẩm thực và nhịp trải nghiệm, giúp bạn dễ dàng chọn chuyến đi phù hợp với quỹ thời gian và sở thích.
              </p>
            </article>
          </div>
          
        </div>
      </section>

      <section id="kham-pha-diem-den" className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Khám phá điểm đến Tour Quốc Tế</h2>
          <p className="t2-section-lead">
            Khám phá các điểm đến tiêu biểu, ẩm thực, văn hóa và lịch trình thuộc tour quốc tế.
          </p>

          <div className="t2-pill-row">
            {PILLS.map((dest) => (
              <Link
                key={dest}
                to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Quốc Tế')}&tenTim=${encodeURIComponent(dest)}`}
                className="t2-pill-btn"
              >
                {dest}
              </Link>
            ))}
            <a href="#danh-sach-diem-den" className="t2-pill-btn t2-pill-secondary">
              Xem thêm
            </a>
          </div>

          <div id="danh-sach-diem-den" className="t2-place-grid">
            {placeList.map((dest) => (
              <Link
                key={dest}
                to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Quốc Tế')}&tenTim=${encodeURIComponent(dest)}`}
                className="t2-place-item"
              >
                {dest}
              </Link>
            ))}
          </div>

          <div className="t2-callout">
            <span>Muốn xem đầy đủ hành trình tour quốc tế?</span>
            <Link to={listUrl} className="t2-link-arrow">
              Mở trang danh sách tour
            </Link>
          </div>
        </div>
      </section>

    

     
      <section id="khoanh-khac-dac-biet" className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Những trải nghiệm khó quên trên Tour Quốc Tế</h2>
          <p className="t2-section-lead">
            Khám phá những điểm dừng chân nổi bật và trải nghiệm đặc sắc thuộc tour quốc tế.
          </p>

          <div className="t2-four-grid">
            {EXPERIENCES.map((item) => (
              <article key={item.title} className="t2-card-item">
                <div className="t2-card-img">
                  <img src={item.img} alt={item.title} loading="lazy" />
                </div>
                <div className="t2-card-content">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  <Link
                    to={`/find-your-tour?loaiTour=${encodeURIComponent('Tour Quốc Tế')}&tenTim=${encodeURIComponent(item.kw)}`}
                    className="t2-link-arrow"
                  >
                    Xem lịch trình
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="danh-gia-tour" className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Đánh giá từ du khách Tour Quốc Tế</h2>
          <p className="t2-section-lead">Xem phản hồi thực tế từ các chuyến đi đã trải nghiệm.</p>

          <div className="t2-reviews-grid">
            {REVIEWS.map((rev, idx) => (
              <article key={`${rev.author}-${idx}`} className="t2-review-card">
                <div className="t2-review-badge">Đánh giá tour • Tour Quốc Tế</div>
                <p className="t2-review-quote">“{rev.quote}”</p>
                <div className="t2-review-meta">
                  <strong>{rev.author}</strong>
                  <span>Tour Quốc Tế</span>
                  <time>{rev.date}</time>
                </div>
              </article>
            ))}
          </div>

          <div className="t2-rating-summary">
            <div className="t2-rating-main">
              <strong>Hành trình tour quốc tế đa dạng</strong>
              <span>Lọc trực tiếp theo điểm đến, mức giá và thời lượng trên trang danh sách tour</span>
            </div>
            <Link to={listUrl} className="t2-link-arrow">
              Xem tất cả tour
            </Link>
          </div>
        </div>
      </section>

      <section className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Tìm tour quốc tế lý tưởng dành cho bạn</h2>

          <div className="t2-four-grid">
            {featuredTours.map((tour) => (
              <article key={tour.maTour} className="t2-card-item">
                <div className="t2-card-img">
                  <img
                    src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                    alt={tour.tenTour}
                    loading="lazy"
                  />
                </div>
                <div className="t2-card-content">
                  <h3>{tour.tenTour}</h3>
                  <p>
                    {tour.diemDen ? `Điểm đến: ${tour.diemDen}. ` : ''}
                    {typeof tour.giaNguoiLon === 'number'
                      ? `Giá từ ${tour.giaNguoiLon.toLocaleString('vi-VN')} đ.`
                      : 'Khám phá lịch trình chi tiết và thời gian khởi hành.'}
                  </p>
                  <Link to={`/tour/${tour.maTour}`} className="t2-link-arrow">
                    Xem chi tiết tour
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="t2-section">
        <div className="t2-container">
          <h2 className="t2-section-title">Những khoảnh khắc đẹp nhất trên Tour Quốc Tế</h2>
          <p className="t2-section-lead">
            Con người thật, hành trình thật. Xem những hình ảnh nổi bật từ các chuyến đi.
          </p>

          <div className="t2-moments-grid">
            {MOMENTS.map((src, idx) => (
              <div key={src} className="t2-moment-thumb">
                <img src={src} alt={`Khoảnh khắc ${idx + 1}`} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cau-hoi-thuong-gap" className="t2-section">
        <div className="t2-container">
          <div className="t2-faq-header">
            <h2 className="t2-section-title">Câu hỏi thường gặp Tour Quốc Tế</h2>
            <button type="button" className="t2-expand-all-btn" onClick={toggleAllFaq}>
              {openFaq.length === FAQS.length ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
            </button>
          </div>

          <div className="t2-faq-list">
            {FAQS.map(([q, a], idx) => {
              const isOpen = openFaq.includes(idx);
              return (
                <div key={q} className={`t2-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="t2-faq-trigger"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{q}</span>
                    <span className="t2-faq-icon">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="t2-faq-panel">
                      <p>{a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="t2-section t2-other-section">
        <div className="t2-container">
          <div className="t2-group">
            <h3>Các loại tour khác</h3>
            <div className="t2-inline-links">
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