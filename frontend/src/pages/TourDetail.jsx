import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, X } from 'lucide-react';
import { tourApi } from '../api/tour/tourApi';
import { reviewApi } from '../api/review/reviewApi';
import { useThemVaoGio } from '../hooks/useGioHang';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/common/ConfirmModal';
import '../styles/tourDetail.css';

const formatVND = (n) =>
  n == null ? '—' : new Intl.NumberFormat('vi-VN').format(n) + ' đ';

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '—';

const MUC_DO = {
  1: 'Rất nhẹ',
  2: 'Nhẹ',
  3: 'Trung bình',
  4: 'Cao',
  5: 'Rất cao',
};

const MUC_DO_MO_TA = {
  1: 'nhẹ nhàng, chủ yếu di chuyển bằng phương tiện và đi bộ quãng ngắn trên mặt phẳng.',
  2: 'nhẹ, phù hợp với đa số du khách, có thể đi bộ tham quan ở mức vừa phải.',
  3: 'trung bình, bao gồm các buổi tham quan đi bộ trên bề mặt không bằng phẳng hoặc có bậc thang.',
  4: 'cao, đòi hỏi thể lực tốt với nhiều hoạt động ngoài trời và di chuyển nhiều.',
  5: 'rất cao, phù hợp với du khách có sức bền tốt và yêu thích vận động mạnh.',
};

const LOAI_TOUR_ROUTES = {
  'tour trong nước': '/loai-tour/tour-trong-nuoc',
  'tour quốc tế': '/loai-tour/tour-quoc-te',
  'tour nghỉ dưỡng': '/loai-tour/tour-nghi-duong',
  'tour mạo hiểm': '/loai-tour/tour-mao-hiem',
  'tour văn hóa - di sản': '/loai-tour/tour-van-hoa-di-san',
  'tour sinh thái - khám phá': '/loai-tour/tour-sinh-thai-kham-pha',
  'tour hành hương - tâm linh': '/loai-tour/tour-hanh-huong-tam-linh',
};

const getLoaiTourLink = (tenLoai) => {
  const key = (tenLoai || '').trim().toLowerCase();
  return LOAI_TOUR_ROUTES[key] || '/loai-tour/tour-trong-nuoc';
};

export default function TourDetail() {
  const params = useParams();
  const maTour = params.maTour || params.id;
  const navigate = useNavigate();
  const { user } = useAuth();

  // State cho Tour
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State cho Reviews
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // State thêm vào giỏ hàng
  const themVaoGioMut = useThemVaoGio();
  const [cartModalLich, setCartModalLich] = useState(null);
  const [slNL, setSlNL] = useState(1);
  const [slTE, setSlTE] = useState(0);
  const [slEB, setSlEB] = useState(0);
  const [cartNotice, setCartNotice] = useState(null);
  const [cartModalErr, setCartModalErr] = useState('');
  const [duongDanChoDangNhap, setDuongDanChoDangNhap] = useState(null);

  const openAddCartModal = (lich) => {
    setCartModalLich(lich);
    setSlNL(1);
    setSlTE(0);
    setSlEB(0);
    setCartModalErr('');
  };

  const handleConfirmAddCart = async () => {
    if (!cartModalLich) return;
    setCartModalErr('');
    try {
      await themVaoGioMut.mutateAsync({
        maLichKhoiHanh: cartModalLich.maLichKH,
        soLuongNguoiLon: slNL,
        soLuongTreEm: slTE,
        soLuongEmBe: slEB,
      });
      setCartModalLich(null);
      setCartNotice('Đã thêm tour vào giỏ hàng thành công!');
      setTimeout(() => setCartNotice(null), 5000);
    } catch (err) {
      setCartModalErr(
        err?.response?.data?.message || 'Không thể thêm vào giỏ hàng.'
      );
    }
  };

  useEffect(() => {
    if (!maTour) {
      setError('Không tìm thấy mã Tour');
      setLoading(false);
      return;
    }

    setLoading(true);
    tourApi
      .getTourById(maTour)
      .then((res) => {
        setTour(res.data);
        setError(null);
      })
      .catch((err) => {
        let msg = 'Không thể tải thông tin tour';
        const data = err.response?.data;
        if (typeof data === 'string') msg = data;
        else if (data && typeof data === 'object' && data.message)
          msg = data.message;
        setError(msg);
      })
      .finally(() => setLoading(false));

    setLoadingReviews(true);
    reviewApi
      .getByTour(maTour)
      .then((res) => {
        setReviews(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error('Lỗi tải đánh giá:', err);
        setReviews([]);
      })
      .finally(() => setLoadingReviews(false));
  }, [maTour]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const dsLich = useMemo(() => tour?.lichKhoiHanhs || [], [tour]);

  const maxGroupSize = useMemo(() => {
    if (dsLich.length === 0) return 'Đang cập nhật';
    const sizes = dsLich.map((l) => Number(l.soChoToiDa) || 0).filter((n) => n > 0);
    if (sizes.length === 0) return 'Đang cập nhật';
    return `Tối đa ${Math.max(...sizes)} khách`;
  }, [dsLich]);

  if (loading) {
    return (
      <div className="tdc-state-box">
        <div className="tdc-spinner" />
        <p>Đang tải thông tin chi tiết hành trình...</p>
      </div>
    );
  }

  if (error || !tour) {
    return (
      <div className="tdc-state-box">
        <h2 className="tdc-error-heading">{error || 'Không tìm thấy tour'}</h2>
        <p>Vui lòng quay lại danh sách tour để chọn hành trình khác.</p>
        <Link to="/find-your-tour" className="tdc-btn-primary">
          Quay lại danh sách tour
        </Link>
      </div>
    );
  }

  const khachSanDauTien = dsLich.length > 0 ? dsLich[0].tenKhachSan : null;
  const hangSao = dsLich.length > 0 ? dsLich[0].hangSaoKhachSan : null;
  const tenLoaiHienTai = tour.tenLoaiTour || tour.loaiTour?.tenLoai || 'Khám phá';
  const loaiTourUrl = getLoaiTourLink(tenLoaiHienTai);

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (Number(r.soSao) || 5), 0) /
          reviews.length
        ).toFixed(1)
      : '5.0';

  const highlights = [
    `Thời gian hành trình: ${tour.thoiLuong || 'Đang cập nhật'}`,
    `Phương tiện di chuyển: ${tour.phuongTien || 'Theo chương trình'}`,
    `Điểm đến nổi bật: ${tour.diemDen || 'Đang cập nhật'}`,
    khachSanDauTien
      ? `Lưu trú dự kiến tại ${khachSanDauTien}${hangSao ? ` (${hangSao}★)` : ''}`
      : 'Hệ thống lưu trú tiêu chuẩn được tuyển chọn',
  ];

  const inclusions = {
    meals:
      tour.tieuChuanLuuTru ||
      'Bao gồm các bữa ăn theo lịch trình chi tiết từng ngày.',
    accommodations: khachSanDauTien
      ? `${khachSanDauTien}${hangSao ? ` (${hangSao} sao)` : ''} — phòng nghỉ tiện nghi, vị trí thuận tiện.`
      : 'Khách sạn tiêu chuẩn chất lượng cao xuyên suốt hành trình.',
    culturalExperiences: [
      'Tham quan các điểm đến tiêu biểu cùng hướng dẫn viên am hiểu địa phương.',
      'Khám phá nhịp sống, kiến trúc và câu chuyện bản sắc đặc trưng.',
    ],
    culinaryInclusions: [
      'Thưởng thức ẩm thực đặc sản vùng miền được chọn lọc.',
      'Trải nghiệm bữa ăn đặc biệt theo chương trình hành trình.',
    ],
  };

  const firstAvailableDate = dsLich.find((l) => l.soChoConLai > 0);

  return (
    <div className="tdc-page">
      {/* 1. HERO SECTION CHUẨN COLLETTE */}
      <section
        className="tdc-hero"
        style={{
          backgroundImage: `url(${
            tour.hinhAnhChinh ||
            'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1800&q=80'
          })`,
        }}
      >
        <div className="tdc-hero-overlay">
          <div className="tdc-container">
            <nav className="tdc-breadcrumb" aria-label="Điều hướng">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <Link to="/find-your-tour">Danh sách tour</Link>
              <span>/</span>
              <span>{tour.tenTour}</span>
            </nav>

            <div className="tdc-hero-badges">
              <span className="tdc-badge-green">Tour Nổi Bật</span>
              <span className="tdc-badge-light">
                {tour.tenLoaiTour || 'Hành trình trọn gói'}
              </span>
              {tour.phongCach && (
                <span className="tdc-badge-light">{tour.phongCach}</span>
              )}
            </div>

            <h1 className="tdc-hero-title">{tour.tenTour}</h1>
            <p className="tdc-hero-location">{tour.diemDen}</p>

            <div className="tdc-hero-actions">
              <button
                type="button"
                className="tdc-btn-primary"
                onClick={() => scrollToSection('tdc-dates')}
              >
                Xem Ngày Khởi Hành &amp; Giá
              </button>
              <button
                type="button"
                className="tdc-btn-ghost"
                onClick={() => scrollToSection('tdc-itinerary')}
              >
                Xem Lịch Trình Chi Tiết
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THANH THÔNG SỐ NHANH (QUICK INFO BAR) */}
      <div className="tdc-quickbar" aria-label="Thông số nhanh của tour">
        <div className="tdc-container tdc-quickbar-grid">
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">THỜI GIAN</span>
            <strong className="tdc-quick-val">{tour.thoiLuong || '—'}</strong>
          </div>
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">QUY MÔ ĐOÀN</span>
            <strong className="tdc-quick-val">{maxGroupSize}</strong>
          </div>
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">GIÁ TỪ / KHÁCH*</span>
            <strong className="tdc-quick-val tdc-price-val">
              {formatVND(tour.giaNguoiLon)}
            </strong>
          </div>
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">ĐÁNH GIÁ</span>
            <strong className="tdc-quick-val">
              ★ {avgRating} ({reviews.length} đánh giá)
            </strong>
          </div>
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">MỨC ĐỘ VẬN ĐỘNG</span>
            <strong className="tdc-quick-val">
              {MUC_DO[tour.mucDoVanDong] || 'Trung bình'}
            </strong>
          </div>
          <div className="tdc-quick-cell">
            <span className="tdc-quick-label">BỮA ĂN</span>
            <strong className="tdc-quick-val">Theo chương trình</strong>
          </div>
          <Link
            to={loaiTourUrl}
            className="tdc-quick-cell"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <span className="tdc-quick-label">PHONG CÁCH TOUR</span>
            <strong className="tdc-quick-val">{tenLoaiHienTai}</strong>
          </Link>
        </div>
      </div>

      {/* 3. THANH NEO MỤC LỤC NHANH */}
      <div className="tdc-subnav-wrap">
        <div className="tdc-container tdc-subnav">
          <button type="button" onClick={() => scrollToSection('tdc-overview')}>
            Tổng quan
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-highlights')}>
            Điểm nhấn
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-inclusions')}>
            Dịch vụ bao gồm
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-itinerary')}>
            Lịch trình
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-dates')}>
            Ngày khởi hành &amp; Giá
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-reviews')}>
            Đánh giá ({reviews.length})
          </button>
          <button type="button" onClick={() => scrollToSection('tdc-essential')}>
            Thông tin cần biết
          </button>
        </div>
      </div>

      {/* NỘI DUNG CHÍNH */}
      <div className="tdc-container tdc-main-body">
        {/* 4. TỔNG QUAN TOUR */}
        <section id="tdc-overview" className="tdc-section">
          <span className="tdc-kicker">TỔNG QUAN HÀNH TRÌNH</span>
          <h2>Giới Thiệu Tour</h2>
          <p className="tdc-overview-text">
            {tour.moTa ||
              'Hành trình được thiết kế trọn gói với lịch trình cân đối giữa tham quan, trải nghiệm văn hóa bản địa và thời gian nghỉ ngơi thư giãn.'}
          </p>
        </section>

        {/* 5. ĐIỂM NHẤN NỔI BẬT */}
        <section id="tdc-highlights" className="tdc-section">
          <span className="tdc-kicker">ĐIỂM ĐÁNG CHÚ Ý</span>
          <h2>Điểm Nhấn Hành Trình</h2>
          <div className="tdc-highlights-grid">
            {highlights.map((item, idx) => (
              <div key={idx} className="tdc-highlight-card">
                <span className="tdc-check-circle">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 6. DỊCH VỤ BAO GỒM & TRẢI NGHIỆM TIÊU BIỂU */}
        <section id="tdc-inclusions" className="tdc-section">
          <span className="tdc-kicker">QUYỀN LỢI TRỌN GÓI</span>
          <h2>Dịch Vụ Bao Gồm &amp; Trải Nghiệm Tiêu Biểu</h2>
          <div className="tdc-inclusions-grid">
            <div className="tdc-inclusion-card">
              <h3>🍽️ Bữa Ăn</h3>
              <p>{inclusions.meals}</p>
            </div>
            <div className="tdc-inclusion-card">
              <h3>🏨 Lưu Trú</h3>
              <p>{inclusions.accommodations}</p>
            </div>
            <div className="tdc-inclusion-card">
              <h3>🎭 Trải Nghiệm Văn Hóa</h3>
              <ul>
                {inclusions.culturalExperiences.map((exp, i) => (
                  <li key={i}>{exp}</li>
                ))}
              </ul>
            </div>
            <div className="tdc-inclusion-card">
              <h3>🍷 Ẩm Thực Đặc Sắc</h3>
              <ul>
                {inclusions.culinaryInclusions.map((exp, i) => (
                  <li key={i}>{exp}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 7. THƯ VIỆN HÌNH ẢNH */}
        {tour.anhs && tour.anhs.length > 0 && (
          <section className="tdc-section">
            <span className="tdc-kicker">HÌNH ẢNH THỰC TẾ</span>
            <h2>Thư Viện Ảnh</h2>
            <div className="tdc-gallery-grid">
              {tour.anhs.map((img, idx) => (
                <div key={idx} className="tdc-gallery-item">
                  <img
                    src={img}
                    alt={`${tour.tenTour} - ảnh ${idx + 1}`}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. LỊCH TRÌNH CHI TIẾT TỪNG NGÀY */}
        <section id="tdc-itinerary" className="tdc-section">
          <span className="tdc-kicker">HÀNH TRÌNH TỪNG NGÀY</span>
          <h2>Lịch Trình Chi Tiết</h2>
          <div className="tdc-itinerary-list">
            {tour.lichTrinhs && tour.lichTrinhs.length > 0 ? (
              tour.lichTrinhs.map((lt) => (
                <article key={lt.ngayThu} className="tdc-itinerary-card">
                  <div className="tdc-day-pill">Ngày {lt.ngayThu}</div>
                  <div className="tdc-itinerary-body">
                    <h3>{lt.tieuDe}</h3>
                    <p>{lt.noiDung}</p>
                    <div className="tdc-itinerary-tags">
                      <span>
                        🏨 Lưu trú: {khachSanDauTien || 'Khách sạn tiêu chuẩn'}
                      </span>
                      <span>
                        🍽️ Bữa ăn:{' '}
                        {lt.ngayThu === 1
                          ? 'Bữa tối theo chương trình'
                          : 'Bữa sáng, Bữa trưa, Bữa tối'}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="tdc-muted-note">
                Lịch trình chi tiết cho hành trình này đang được cập nhật.
              </p>
            )}
          </div>
        </section>

        {/* 9. NGÀY KHỞI HÀNH & BẢNG GIÁ */}
        <section id="tdc-dates" className="tdc-section">
          <span className="tdc-kicker">LỊCH TRÌNH MỞ BÁN</span>
          <h2>Ngày Khởi Hành &amp; Bảng Giá</h2>

          {cartNotice && (
            <div className="tdc-cart-toast">
              <span>✓ {cartNotice}</span>
              <Link to="/cart">Xem giỏ hàng →</Link>
            </div>
          )}

          <div className="tdc-table-wrap">
            <table className="tdc-table">
              <thead>
                <tr>
                  <th>Ngày khởi hành</th>
                  <th>Ngày kết thúc</th>
                  <th>Lưu trú</th>
                  <th>Tình trạng chỗ</th>
                  <th>Giá từ / khách</th>
                  <th className="tdc-th-action">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {dsLich.length > 0 ? (
                  dsLich.map((l) => {
                    const conCho = l.soChoConLai > 0;
                    return (
                      <tr key={l.maLichKH}>
                        <td className="tdc-bold">
                          {formatDate(l.ngayKhoiHanh)}
                        </td>
                        <td>{formatDate(l.ngayKetThuc)}</td>
                        <td>
                          {l.tenKhachSan}{' '}
                          {l.hangSaoKhachSan ? `(${l.hangSaoKhachSan}★)` : ''}
                        </td>
                        <td>
                          <span
                            className={`tdc-avail-badge ${
                              conCho ? 'is-available' : 'is-full'
                            }`}
                          >
                            {conCho ? `Còn ${l.soChoConLai} chỗ` : 'Hết chỗ'}
                          </span>
                        </td>
                        <td className="tdc-bold tdc-price-cell">
                          {formatVND(tour.giaNguoiLon)}
                        </td>
                        <td>
                          <div className="tdc-row-actions">
                            <button
                              type="button"
                              className="tdc-btn-cart"
                              disabled={!conCho}
                              onClick={() => openAddCartModal(l)}
                            >
                              <ShoppingCart size={14} />
                              <span>Thêm giỏ</span>
                            </button>
                            <button
                              type="button"
                              className="tdc-btn-book-sm"
                              disabled={!conCho}
                              onClick={() => {
                                const urlDat = `/booking/${maTour}?maLichKH=${l.maLichKH}`;
                                if (!user) {
                                  setDuongDanChoDangNhap(urlDat);
                                  return;
                                }
                                navigate(urlDat);
                              }}
                            >
                              Đặt ngay
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="tdc-table-empty">
                      Hiện tại chưa có lịch khởi hành nào được mở bán.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 11. ĐÁNH GIÁ TỪ DU KHÁCH */}
        <section id="tdc-reviews" className="tdc-section">
          <span className="tdc-kicker">CẢM NHẬN THỰC TẾ</span>
          <h2>Đánh Giá Từ Du Khách</h2>

          {loadingReviews ? (
            <p className="tdc-muted-note">Đang tải đánh giá...</p>
          ) : reviews.length > 0 ? (
            <div className="tdc-reviews-grid">
              {reviews.map((r, index) => (
                <article key={index} className="tdc-review-card">
                  <div className="tdc-review-top">
                    <div>
                      <strong>{r.tenNguoiDung || 'Du khách'}</strong>
                      <span className="tdc-review-date">
                        {formatDate(r.ngayTao)}
                      </span>
                    </div>
                    <span className="tdc-review-stars">
                      {'★'.repeat(Math.max(1, Math.min(5, Number(r.soSao) || 5)))}
                    </span>
                  </div>
                  <p className="tdc-review-comment">“{r.binhLuan}”</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="tdc-muted-note">
              Chưa có đánh giá nào cho hành trình này.
            </p>
          )}
        </section>

        {/* 12. THÔNG TIN CẦN BIẾT */}
        <section id="tdc-essential" className="tdc-section">
          <span className="tdc-kicker">CHUẨN BỊ TRƯỚC CHUYẾN ĐI</span>
          <h2>Thông Tin Cần Biết</h2>
          <div className="tdc-essential-grid">
            <div className="tdc-essential-card">
              <h3>Mức Độ Vận Động</h3>
              <p>
                Hành trình có mức vận động{' '}
                <strong>{MUC_DO[tour.mucDoVanDong]?.toLowerCase() || 'trung bình'}</strong>,{' '}
                {MUC_DO_MO_TA[tour.mucDoVanDong] ||
                  'bao gồm các hoạt động tham quan và di chuyển bộ theo chương trình.'}
              </p>
            </div>
            <div className="tdc-essential-card">
              <h3>Giấy Tờ Tùy Thân</h3>
              <p>
                Vui lòng chuẩn bị CCCD/Hộ chiếu còn hiệu lực và kiểm tra đầy đủ yêu cầu giấy tờ/thị thực cho điểm đến trước ngày khởi hành.
              </p>
            </div>
            <div className="tdc-essential-card">
              <h3>Gợi Ý Hành Lý</h3>
              <p>
                Nên mang giày đi bộ êm chân, trang phục phù hợp thời tiết địa phương, mũ nón chống nắng và bình nước cá nhân.
              </p>
            </div>
          </div>
        </section>

        {/* 13. KHỐI KÊU GỌI ĐẶT TOUR CUỐI TRANG */}
        <section className="tdc-cta-banner">
          <div>
            <span className="tdc-cta-kicker">SẴN SÀNG CHO CHUYẾN ĐI TIẾP THEO?</span>
            <h2>Đặt Chỗ Cho Hành Trình {tour.tenTour}</h2>
            <p>
              Giữ chỗ sớm để nhận mức giá tốt nhất và được đội ngũ tư vấn hỗ trợ chi tiết từng bước.
            </p>
          </div>
          <div className="tdc-cta-actions">
            <button
              type="button"
              className="tdc-btn-primary"
              disabled={!firstAvailableDate}
              onClick={() => {
                if (!firstAvailableDate) {
                  alert('Hiện tại tour này đã hết chỗ!');
                  return;
                }
                const urlDat = `/booking/${maTour}?maLichKH=${firstAvailableDate.maLichKH}`;
                if (!user) {
                  setDuongDanChoDangNhap(urlDat);
                  return;
                }
                navigate(urlDat);
              }}
            >
              Đặt Tour Ngay
            </button>
            <Link to="/find-your-tour" className="tdc-btn-ghost">
              Xem Tour Khác
            </Link>
          </div>
        </section>
      </div>

      {/* MODAL CHỌN SỐ LƯỢNG KHÁCH KHI THÊM VÀO GIỎ */}
      {cartModalLich && (
        <div
          className="tdc-modal-backdrop"
          onClick={() => setCartModalLich(null)}
        >
          <div className="tdc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="tdc-modal-head">
              <h3>Thêm tour vào giỏ hàng</h3>
              <button
                type="button"
                className="tdc-modal-close"
                onClick={() => setCartModalLich(null)}
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <div className="tdc-modal-sub">
              Khởi hành: <strong>{formatDate(cartModalLich.ngayKhoiHanh)}</strong> · Còn{' '}
              <strong>{cartModalLich.soChoConLai}</strong> chỗ
            </div>

            {cartModalErr && (
              <div className="tdc-modal-err">{cartModalErr}</div>
            )}

            {[
              { label: 'Người lớn', price: tour.giaNguoiLon, val: slNL, set: setSlNL },
              { label: 'Trẻ em', price: tour.giaTreEm, val: slTE, set: setSlTE },
              { label: 'Em bé', price: tour.giaEmBe, val: slEB, set: setSlEB },
            ].map((row) => (
              <div key={row.label} className="tdc-qty-row">
                <div>
                  <div className="tdc-qty-label">{row.label}</div>
                  <div className="tdc-qty-price">{formatVND(row.price)}</div>
                </div>
                <div className="tdc-qty-controls">
                  <button
                    type="button"
                    onClick={() => row.set((v) => Math.max(0, v - 1))}
                  >
                    -
                  </button>
                  <strong>{row.val}</strong>
                  <button type="button" onClick={() => row.set((v) => v + 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}

            <div className="tdc-modal-footer">
              <button
                type="button"
                className="tdc-btn-cancel"
                onClick={() => setCartModalLich(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="tdc-btn-confirm"
                disabled={themVaoGioMut.isPending}
                onClick={handleConfirmAddCart}
              >
                {themVaoGioMut.isPending ? 'Đang thêm...' : 'Thêm vào giỏ'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(duongDanChoDangNhap)}
        variant="warning"
        title="Yêu cầu đăng nhập"
        message="Vui lòng đăng nhập để đặt tour. Khi chưa đăng nhập, bạn vẫn có thể thêm tour vào giỏ hàng trước."
        confirmText="Đăng nhập"
        cancelText="Để sau"
        onConfirm={() => {
          const url = duongDanChoDangNhap;
          setDuongDanChoDangNhap(null);
          window.dispatchEvent(
            new CustomEvent('open-auth-modal', {
              detail: { tab: 'login', redirectTo: url },
            })
          );
        }}
        onCancel={() => setDuongDanChoDangNhap(null)}
      />
    </div>
  );
}