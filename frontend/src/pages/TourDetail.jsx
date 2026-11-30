import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useThemVaoGio } from '../hooks/useGioHang';
import '../styles/tourDetail.css';

// Các hàm format
const formatVND = (n) => n == null ? '—' : new Intl.NumberFormat('vi-VN').format(n) + ' đ';
const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const MUC_DO = { 1: 'Rất nhẹ', 2: 'Nhẹ', 3: 'Trung bình', 4: 'Cao', 5: 'Rất cao' };

export default function TourDetail() {
    const params = useParams(); 
    const maTour = params.maTour || params.id; 
    const navigate = useNavigate();
    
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
            setCartModalErr(err?.response?.data?.message || 'Không thể thêm vào giỏ hàng.');
        }
    };

    useEffect(() => {
        if (!maTour) {
            setError('Không tìm thấy mã Tour');
            setLoading(false);
            return;
        }

        // 1. Gọi API lấy chi tiết Tour
        setLoading(true);
        axiosClient.get(`/tour/${maTour}`)
            .then((res) => {
                setTour(res.data);
                setError(null);
            })
            .catch((err) => {
                let msg = 'Không thể tải thông tin tour';
                const data = err.response?.data;
                if (typeof data === 'string') msg = data;
                else if (data && typeof data === 'object' && data.message) msg = data.message;
                setError(msg);
            })
            .finally(() => setLoading(false));

        // 2. Gọi API lấy Đánh giá (Reviews) của Tour này
        setLoadingReviews(true);
        axiosClient.get(`/danh-gia/tour/${maTour}`)
            .then((res) => {
                setReviews(res.data || []);
            })
            .catch((err) => {
                console.error("Lỗi tải đánh giá:", err);
                setReviews([]); // Lỗi thì để mảng rỗng
            })
            .finally(() => setLoadingReviews(false));

    }, [maTour]);

    if (loading) return <div className="loading-state">Đang tải thông tin tour...</div>;
    if (error) return (
        <div className="loading-state">
            <h2 style={{ color: 'red' }}>{error}</h2>
            <Link to="/tour" className="btn btn-primary" style={{ marginTop: '20px' }}>Quay lại danh sách</Link>
        </div>
    );

    // Chuẩn bị dữ liệu hiển thị
    const dsLich = tour.lichKhoiHanhs || [];
    const maxGroupSize = dsLich.length > 0 ? Math.max(...dsLich.map(l => l.soChoToiDa)) : 'Đang cập nhật';
    const khachSanDauTien = dsLich.length > 0 ? dsLich[0].tenKhachSan : null;
    const hangSao = dsLich.length > 0 ? dsLich[0].hangSaoKhachSan : null;
    
    // Tính điểm đánh giá trung bình
    const avgRating = reviews.length > 0 
        ? (reviews.reduce((sum, r) => sum + r.soSao, 0) / reviews.length).toFixed(1)
        : '5.0';

    const highlights = [
        `Thời gian: ${tour.thoiLuong}`,
        `Phương tiện: ${tour.phuongTien}`,
        `Điểm đến: ${tour.diemDen}`,
        khachSanDauTien ? `Lưu trú tại ${khachSanDauTien} ${hangSao ? `(${hangSao}★)` : ''}` : null
    ].filter(Boolean);

    const inclusions = {
        meals: "Bao gồm các bữa ăn theo chương trình tour",
        accommodations: khachSanDauTien ? `${khachSanDauTien} ${hangSao ? `(${hangSao} sao)` : ''}` : "Khách sạn tiêu chuẩn",
        culturalExperiences: ["Tham quan các danh lam thắng cảnh nổi tiếng", "Trải nghiệm văn hóa bản địa độc đáo"],
        culinaryInclusions: ["Thưởng thức đặc sản địa phương", "Tiệc tối theo chương trình"]
    };

    return (
        <div className="tour-detail-page">
            {/* 1. HERO SECTION */}
            <section className="tour-hero" style={{ backgroundImage: `url(${tour.hinhAnhChinh})` }}>
                <div className="hero-overlay">
                    <div className="container">
                        <div className="hero-badges">
                            <span className="badge-new">New Tour</span>
                            <span className="badge-style">{tour.tenLoaiTour || 'Classic'}</span>
                            <span className="badge-style">Holiday</span>
                        </div>
                        <h1>{tour.tenTour}</h1>
                        <p className="hero-location">📍 {tour.diemDen}</p>
                    </div>
                </div>
            </section>

            {/* 2. QUICK INFO BAR */}
            <div className="quick-info-bar">
                <div className="container quick-info-grid">
                    <div className="info-item">
                        <span className="info-label">DAYS</span>
                        <span className="info-value">{tour.thoiLuong}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">GROUP SIZE</span>
                        <span className="info-value">{maxGroupSize}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">FROM (PER PERSON*)</span>
                        <span className="info-value price">{formatVND(tour.giaNguoiLon)}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">REVIEWS</span>
                        <span className="info-value">⭐ {avgRating} ({reviews.length} đánh giá)</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">ACTIVITY LEVEL</span>
                        <span className="info-value">{MUC_DO[tour.mucDoVanDong] || 'Trung bình'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">MEALS</span>
                        <span className="info-value">Theo chương trình</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">TRAVEL STYLE</span>
                        <span className="info-value">{tour.tenLoaiTour || 'Khám phá'}</span>
                    </div>
                </div>
            </div>

            <div className="container tour-detail-content">
                {/* 3. TOUR OVERVIEW */}
                <section className="detail-section">
                    <h2>Tour Overview</h2>
                    <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#444' }}>
                        {tour.moTa || 'Đang cập nhật mô tả...'}
                    </p>
                </section>

                {/* 4. HIGHLIGHTS */}
                <section className="detail-section">
                    <h2>Highlights</h2>
                    <div className="highlights-grid">
                        {highlights.map((item, index) => (
                            <div key={index} className="highlight-item">
                                <span className="highlight-icon">✓</span>
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 5. INCLUSIONS */}
                <section className="detail-section">
                    <h2>Inclusions & Featured Experiences</h2>
                    <div className="inclusions-grid">
                        <div className="inclusion-card">
                            <h3>🍽️ Meals</h3>
                            <p>{inclusions.meals}</p>
                        </div>
                        <div className="inclusion-card">
                            <h3>🏨 Accommodations</h3>
                            <p>{inclusions.accommodations}</p>
                        </div>
                        <div className="inclusion-card">
                            <h3>🎭 Cultural Experiences</h3>
                            <ul>
                                {inclusions.culturalExperiences.map((exp, i) => <li key={i}>{exp}</li>)}
                            </ul>
                        </div>
                        <div className="inclusion-card">
                            <h3>🍷 Culinary Inclusions</h3>
                            <ul>
                                {inclusions.culinaryInclusions.map((exp, i) => <li key={i}>{exp}</li>)}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* 6. GALLERY */}
                {tour.anhs && tour.anhs.length > 0 && (
                    <section className="detail-section">
                        <h2>Gallery</h2>
                        <div className="gallery-grid">
                            {tour.anhs.map((img, index) => (
                                <div key={index} className="gallery-item">
                                    <img src={img} alt={`Tour - ${index}`} />
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* 7. ITINERARY */}
                <section className="detail-section">
                    <h2>Itinerary</h2>
                    <div className="itinerary-list">
                        {tour.lichTrinhs && tour.lichTrinhs.length > 0 ? (
                            tour.lichTrinhs.map((lt) => (
                                <div key={lt.ngayThu} className="itinerary-item collette-style">
                                    <div className="itinerary-day">
                                        Day {lt.ngayThu}
                                    </div>
                                    <div className="itinerary-content">
                                        <h4>{lt.tieuDe}</h4>
                                        <p>{lt.noiDung}</p>
                                        <div className="itinerary-meta">
                                            <span>🏨 {khachSanDauTien || 'Khách sạn tiêu chuẩn'}</span>
                                            <span>🍽️ {lt.ngayThu === 1 ? 'Bữa tối (D)' : 'Bữa sáng (B), Bữa trưa (L), Bữa tối (D)'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#666', fontStyle: 'italic' }}>Lịch trình chi tiết cho tour này đang được cập nhật.</p>
                        )}
                    </div>
                </section>

                {/* 8. TOUR DATES & PRICING */}
                <section className="detail-section">
                    <h2>Tour Dates & Pricing</h2>
                    {cartNotice && (
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '10px 14px',
                                marginBottom: 14,
                                borderRadius: 8,
                                background: '#f0fdf4',
                                border: '1px solid #bbf7d0',
                                color: '#166534',
                                fontSize: 14,
                            }}
                        >
                            <span>{cartNotice}</span>
                            <Link to="/cart" style={{ color: '#15803d', fontWeight: 700, textDecoration: 'underline' }}>
                                Xem giỏ hàng →
                            </Link>
                        </div>
                    )}
                    <div className="tour-dates-table-wrapper">
                        <table className="tour-dates-table">
                            <thead>
                                <tr>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Accommodation</th>
                                    <th>Availability</th>
                                    <th>Price From</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {dsLich.length > 0 ? (
                                    dsLich.map((l) => {
                                        const conCho = l.soChoConLai > 0;
                                        return (
                                            <tr key={l.maLichKH}>
                                                <td className="fw-bold">{formatDate(l.ngayKhoiHanh)}</td>
                                                <td>{formatDate(l.ngayKetThuc)}</td>
                                                <td>{l.tenKhachSan} {l.hangSaoKhachSan ? `(${l.hangSaoKhachSan}★)` : ''}</td>
                                                <td>
                                                    <span className={`status-badge ${conCho ? 'available' : 'sold-out'}`}>
                                                        {conCho ? `Còn ${l.soChoConLai} chỗ` : 'Hết chỗ'}
                                                    </span>
                                                </td>
                                                <td className="fw-bold text-primary">{formatVND(tour.giaNguoiLon)}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                        <button
                                                            type="button"
                                                            disabled={!conCho}
                                                            onClick={() => openAddCartModal(l)}
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: 5,
                                                                padding: '8px 12px',
                                                                borderRadius: 6,
                                                                border: '1px solid #cbd5e1',
                                                                background: '#ffffff',
                                                                color: '#0f172a',
                                                                fontWeight: 600,
                                                                fontSize: 13,
                                                                cursor: conCho ? 'pointer' : 'not-allowed',
                                                                opacity: conCho ? 1 : 0.5,
                                                                whiteSpace: 'nowrap',
                                                            }}
                                                        >
                                                            <ShoppingCart size={14} />
                                                            <span>Thêm giỏ</span>
                                                        </button>
                                                        <button
                                                            className="btn-book-table"
                                                            disabled={!conCho}
                                                            onClick={() => navigate(`/booking/${maTour}?maLichKH=${l.maLichKH}`)}
                                                        >
                                                            Book Now
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center' }}>Hiện tại chưa có lịch khởi hành nào được mở bán.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* 9. ENHANCE YOUR TOUR (Giữ nguyên mẫu quảng cáo) */}
                <section className="detail-section">
                    <h2>Enhance Your Tour</h2>
                    <div className="enhance-tour-grid">
                        <div className="enhance-card">
                            <img src="https://images.unsplash.com/photo-1542314831-c6a4d1424b1b?w=600&q=80" alt="Pre Night" />
                            <div className="enhance-content">
                                <h4>Pre-Night Stay</h4>
                                <p>Arrive a day early to relax and adjust to the local time. Includes hotel and breakfast.</p>
                            </div>
                        </div>
                        <div className="enhance-card">
                            <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80" alt="Post Night" />
                            <div className="enhance-content">
                                <h4>Post-Night Stay</h4>
                                <p>Extend your stay by one night at the end of the tour to explore at your own pace.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 10. REVIEWS (Lấy dữ liệu thật 100%) */}
                <section className="detail-section">
                    <h2>Reviews</h2>
                    {loadingReviews ? (
                        <p>Đang tải đánh giá...</p>
                    ) : reviews.length > 0 ? (
                        <div className="reviews-wrapper">
                            {reviews.map((r, index) => (
                                <div key={index} className="review-card">
                                    <div className="review-header">
                                        <div className="reviewer-info">
                                            <strong>{r.tenNguoiDung}</strong>
                                            <span className="review-date">{formatDate(r.ngayTao)}</span>
                                        </div>
                                        <div className="review-stars">
                                            {'⭐'.repeat(r.soSao)}
                                        </div>
                                    </div>
                                    <p className="review-text">"{r.binhLuan}"</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#666', fontStyle: 'italic' }}>Chưa có đánh giá nào cho tour này.</p>
                    )}
                </section>

                {/* 11. ESSENTIAL INFO */}
                <section className="detail-section">
                    <h2>Essential Tour Information</h2>
                    <div className="essential-info-grid">
                        <div className="info-box">
                            <span className="icon">💪</span>
                            <h4>Activity Level</h4>
                            <p>This tour requires {MUC_DO[tour.mucDoVanDong]?.toLowerCase() || 'moderate'} physical activity, including walking over uneven surfaces.</p>
                        </div>
                        <div className="info-box">
                            <span className="icon">🛂</span>
                            <h4>Documents</h4>
                            <p>Please ensure you have a valid ID or Passport for travel. Check visa requirements for your destination.</p>
                        </div>
                        <div className="info-box">
                            <span className="icon">🎒</span>
                            <h4>Packing Tips</h4>
                            <p>Comfortable walking shoes, weather-appropriate clothing, and a reusable water bottle are recommended.</p>
                        </div>
                    </div>
                </section>

                {/* 12. FINAL CTA */}
                <section className="detail-section cta-section">
                    <h2>Ready to Book?</h2>
                    <p>Contact us to reserve your spot on this tour.</p>
                    <div className="cta-buttons">
                        <button 
                            className="btn btn-primary btn-lg" 
                            disabled={dsLich.length === 0}
                            onClick={() => {
                                const dotDauTien = dsLich.find(l => l.soChoConLai > 0);
                                if (dotDauTien) navigate(`/booking/${maTour}?maLichKH=${dotDauTien.maLichKH}`);
                                else alert('Hiện tại tour này đã hết chỗ!');
                            }}
                        >
                            Book Now
                        </button>
                        <button className="btn btn-outline btn-lg">Request a Quote</button>
                    </div>
                </section>

            </div>
            {/* Modal chọn số lượng khách khi thêm vào giỏ */}
            {cartModalLich && (
                <div
                    onClick={() => setCartModalLich(null)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 16,
                        zIndex: 1200,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: 420,
                            background: '#ffffff',
                            borderRadius: 12,
                            padding: 20,
                            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <h3 style={{ margin: 0, fontSize: 17, color: '#0f172a' }}>Thêm tour vào giỏ hàng</h3>
                            <button
                                type="button"
                                onClick={() => setCartModalLich(null)}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    background: '#f8fafc',
                                    borderRadius: 8,
                                    width: 30,
                                    height: 30,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                }}
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div style={{ fontSize: 13.5, color: '#475569', marginBottom: 14 }}>
                            Khởi hành: <strong>{formatDate(cartModalLich.ngayKhoiHanh)}</strong> · Còn{' '}
                            <strong>{cartModalLich.soChoConLai}</strong> chỗ
                        </div>

                        {cartModalErr && (
                            <div
                                style={{
                                    padding: '8px 12px',
                                    marginBottom: 12,
                                    borderRadius: 8,
                                    background: '#fef2f2',
                                    border: '1px solid #fecaca',
                                    color: '#991b1b',
                                    fontSize: 13,
                                }}
                            >
                                {cartModalErr}
                            </div>
                        )}

                        {[
                            { label: 'Người lớn', price: tour.giaNguoiLon, val: slNL, set: setSlNL },
                            { label: 'Trẻ em', price: tour.giaTreEm, val: slTE, set: setSlTE },
                            { label: 'Em bé', price: tour.giaEmBe, val: slEB, set: setSlEB },
                        ].map((row) => (
                            <div
                                key={row.label}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 0',
                                    borderBottom: '1px solid #f1f5f9',
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{row.label}</div>
                                    <div style={{ fontSize: 12.5, color: '#64748b' }}>{formatVND(row.price)}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <button
                                        type="button"
                                        onClick={() => row.set((v) => Math.max(0, v - 1))}
                                        style={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: 6,
                                            border: '1px solid #cbd5e1',
                                            background: '#ffffff',
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                        }}
                                    >
                                        -
                                    </button>
                                    <strong style={{ minWidth: 20, textAlign: 'center' }}>{row.val}</strong>
                                    <button
                                        type="button"
                                        onClick={() => row.set((v) => v + 1)}
                                        style={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: 6,
                                            border: '1px solid #cbd5e1',
                                            background: '#ffffff',
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                        }}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                            <button
                                type="button"
                                onClick={() => setCartModalLich(null)}
                                style={{
                                    padding: '9px 14px',
                                    borderRadius: 8,
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    color: '#334155',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                disabled={themVaoGioMut.isPending}
                                onClick={handleConfirmAddCart}
                                style={{
                                    padding: '9px 16px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: '#0f172a',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                {themVaoGioMut.isPending ? 'Đang thêm...' : 'Thêm vào giỏ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}