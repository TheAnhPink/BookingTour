import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient'; // Đảm bảo đúng đường dẫn tới axiosClient của bạn
import '../styles/tourDetail.css';

// Hàm format tiền VNĐ
const formatVND = (n) =>
    n == null ? '—' : new Intl.NumberFormat('vi-VN').format(n) + ' đ';

// Hàm format ngày
const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

// Map mức độ vận động từ số (1-5) sang chữ
const MUC_DO = { 1: 'Rất nhẹ', 2: 'Nhẹ', 3: 'Trung bình', 4: 'Cao', 5: 'Rất cao' };

export default function TourDetail() {
    const { maTour } = useParams(); // Lấy maTour từ URL (/tour/:maTour)
    const navigate = useNavigate();

    const [tour, setTour] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Gọi API lấy chi tiết tour
    useEffect(() => {
        setLoading(true);
        axiosClient.get(`/tour/${maTour}`)
            .then((res) => {
                setTour(res.data);
                setError(null);
            })
            .catch((err) => {
                console.error(err);
                // Backend trả về chuỗi lỗi (vd: "Không tìm thấy tour có mã: 99")
                setError(err.response?.data || 'Không thể tải thông tin tour');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [maTour]);

    if (loading) return <div className="loading-state">Đang tải thông tin tour...</div>;
    if (error) return (
        <div className="loading-state">
            <h2 style={{ color: 'red' }}>{error}</h2>
            <Link to="/tour" className="btn btn-primary" style={{ marginTop: '20px' }}>Quay lại danh sách</Link>
        </div>
    );

    // Lấy ds lịch khởi hành
    const dsLich = tour.lichKhoiHanhs || [];
    
    // Tính tổng số chỗ còn lại
    const tongChoConLai = dsLich.reduce((sum, item) => sum + (item.soChoConLai || 0), 0);
    const hetChoTatCa = dsLich.length > 0 && tongChoConLai === 0;

    return (
        <div className="tour-detail-page">
            {/* Hero Section */}
            <section className="tour-hero" style={{ backgroundImage: `url(${tour.hinhAnhChinh})` }}>
                <div className="hero-overlay">
                    <div className="container">
                        <div className="hero-badges">
                            <span className="badge-new">New Tour</span>
                            <span className="badge-style">{tour.tenLoaiTour || 'Tour'}</span>
                            {hetChoTatCa && <span className="badge-style" style={{background:'red'}}>Hết chỗ</span>}
                        </div>
                        <h1>{tour.tenTour}</h1>
                        <p className="hero-location">📍 {tour.diemDen}</p>
                    </div>
                </div>
            </section>

            {/* Quick Info Bar */}
            <div className="quick-info-bar">
                <div className="container quick-info-grid">
                    <div className="info-item">
                        <span className="info-label">DAYS</span>
                        <span className="info-value">{tour.thoiLuong}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">GROUP SIZE</span>
                        <span className="info-value">
                            {dsLich.length > 0 ? Math.max(...dsLich.map(l => l.soChoToiDa)) : 'Đang cập nhật'}
                        </span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">FROM (PER PERSON*)</span>
                        <span className="info-value price">{formatVND(tour.giaNguoiLon)}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">TRANSPORT</span>
                        <span className="info-value">{tour.phuongTien}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">ACTIVITY LEVEL</span>
                        <span className="info-value">{MUC_DO[tour.mucDoVanDong] || '—'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">REMAINING SLOTS</span>
                        <span className="info-value" style={{ color: hetChoTatCa ? 'red' : 'green' }}>
                            {tongChoConLai} chỗ
                        </span>
                    </div>
                </div>
            </div>

            <div className="container tour-detail-content">
                {/* Tour Overview */}
                <section className="detail-section">
                    <h2>Tour Overview</h2>
                    <p>{tour.moTa || 'Đang cập nhật mô tả...'}</p>
                </section>

                {/* Gallery (Thay thế Highlights vì backend không có) */}
                {tour.anhs && tour.anhs.length > 0 && (
                    <section className="detail-section">
                        <h2>Gallery</h2>
                        <div className="highlights-grid">
                            {tour.anhs.map((img, index) => (
                                <div key={index} className="highlight-item" style={{ padding: 0, overflow: 'hidden' }}>
                                    <img src={img} alt="Tour" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px' }} />
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Itinerary */}
                {tour.lichTrinhs && tour.lichTrinhs.length > 0 && (
                    <section className="detail-section">
                        <h2>Itinerary</h2>
                        <div className="itinerary-list">
                            {tour.lichTrinhs.map((lt) => (
                                <div key={lt.ngayThu} className="itinerary-item">
                                    <div className="itinerary-day">Day {lt.ngayThu}</div>
                                    <div className="itinerary-content">
                                        <h4>{lt.tieuDe}</h4>
                                        <p>{lt.noiDung}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* CÁC ĐỢT KHỞI HÀNH (Bắt buộc phải có để đặt tour) */}
                {dsLich.length > 0 && (
                    <section className="detail-section">
                        <h2>Available Departures</h2>
                        <div className="itinerary-list">
                            {dsLich.map((l) => {
                                const conCho = l.soChoConLai > 0;
                                return (
                                    <div key={l.maLichKH} className="itinerary-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div className="itinerary-day" style={{ marginBottom: '8px' }}>
                                                {formatDate(l.ngayKhoiHanh)} - {formatDate(l.ngayKetThuc)}
                                            </div>
                                            <div style={{ fontSize: '14px', color: '#555' }}>
                                                🏨 {l.tenKhachSan || 'Đang cập nhật'} {l.hangSaoKhachSan ? `(${l.hangSaoKhachSan}★)` : ''} <br/>
                                                <span style={{ color: conCho ? 'green' : 'red' }}>
                                                    {conCho ? `Còn ${l.soChoConLai}/${l.soChoToiDa} chỗ` : 'Đã hết chỗ'}
                                                </span>
                                            </div>
                                        </div>
                                        <button 
                                            className="btn btn-primary" 
                                            disabled={!conCho}
                                            onClick={() => navigate(`/booking/${tour.maTour}?maLichKH=${l.maLichKH}`)}
                                        >
                                            {conCho ? 'Chọn đợt này' : 'Hết chỗ'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* CTA Section */}
                <section className="detail-section cta-section">
                    <h2>Ready to Book?</h2>
                    <p>Contact us to reserve your spot on this tour.</p>
                    <div className="cta-buttons">
                        <button 
                            className="btn btn-primary btn-lg" 
                            disabled={dsLich.length === 0 || hetChoTatCa}
                            onClick={() => {
                                const dotDauTien = dsLich.find(l => l.soChoConLai > 0);
                                if (dotDauTien) {
                                    navigate(`/booking/${tour.maTour}?maLichKH=${dotDauTien.maLichKH}`);
                                } else {
                                    alert('Hiện tại tour này đã hết chỗ!');
                                }
                            }}
                        >
                            Book Now
                        </button>
                        <button className="btn btn-outline btn-lg">Request a Quote</button>
                    </div>
                </section>
            </div>
        </div>
    );
}