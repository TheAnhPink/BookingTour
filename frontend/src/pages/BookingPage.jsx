import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { bookingApi } from '../api/booking/bookingApi';
import '../styles/booking.css';

const STEPS = [
    { id: 1, label: 'Rooming & Travelers' },
    { id: 2, label: 'Tour Customizations' },
    { id: 3, label: 'Flights & Protection' },
    { id: 4, label: 'Traveler Information' },
    { id: 5, label: 'Summary & Payment' }
];

const EXTRA_FEES = {
    protectionPlan: 299000,
    flexibleAir: 500000
};

const PASSENGER_DEFAULTS = {
    NGUOI_LON: { label: 'Người lớn', birthDate: '1992-01-01' },
    TRE_EM: { label: 'Trẻ em', birthDate: '2016-01-01' },
    EM_BE: { label: 'Em bé', birthDate: '2024-01-01' }
};

function createPassenger(type, index, overrides = {}) {
    const cfg = PASSENGER_DEFAULTS[type];
    return {
        hoTen: overrides.hoTen ?? `${cfg.label} ${index}`,
        loaiHanhKhach: type,
        ngaySinh: overrides.ngaySinh ?? cfg.birthDate,
        gioiTinh: overrides.gioiTinh ?? 'Nam',
        cccdHoChieu: overrides.cccdHoChieu ?? ''
    };
}

function resizeByType(list, count, type, leadOverrides = null) {
    const filtered = list.filter(p => p.loaiHanhKhach === type);
    return Array.from({ length: count }, (_, idx) => {
        const existing = filtered[idx];
        if (idx === 0 && leadOverrides) {
            return {
                hoTen: leadOverrides.hoTen || existing?.hoTen || `${PASSENGER_DEFAULTS[type].label} 1`,
                loaiHanhKhach: type,
                ngaySinh: leadOverrides.ngaySinh || existing?.ngaySinh || PASSENGER_DEFAULTS[type].birthDate,
                gioiTinh: leadOverrides.gioiTinh || existing?.gioiTinh || 'Nam',
                cccdHoChieu: leadOverrides.cccdHoChieu ?? existing?.cccdHoChieu ?? ''
            };
        }
        return existing || createPassenger(type, idx + 1);
    });
}

export default function BookingPage() {
    const { id: maTour } = useParams();
    const [searchParams] = useSearchParams();
    const maLichKH = searchParams.get('maLichKH');
    const navigate = useNavigate();

    const [tour, setTour] = useState(null);
    const [lichKH, setLichKH] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState('');
    const [activeStep, setActiveStep] = useState(1);

    const [bookingData, setBookingData] = useState({
        rooms: 1,
        roomType: 'DOUBLE_TWIN',
        adults: 1,
        children: 0,
        babies: 0,
        protectionPlan: false,
        flexibleAir: false,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        paymentMethod: 'CHUYEN_KHOAN',
        promoCode: ''
    });

    const [passengers, setPassengers] = useState(() => [createPassenger('NGUOI_LON', 1)]);

    useEffect(() => {
        if (!maLichKH) {
            setError('Không tìm thấy lịch khởi hành cho chuyến đi này.');
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);
        setError(null);

        axiosClient
            .get(`/tour/${maTour}`)
            .then(res => {
                if (!active) return;
                const data = res.data;
                setTour(data);
                const found = data?.lichKhoiHanhs?.find(
                    item => Number(item.maLichKH) === Number(maLichKH)
                );
                if (found) {
                    setLichKH(found);
                } else {
                    setError('Lịch khởi hành không tồn tại hoặc không hợp lệ.');
                }
            })
            .catch(() => {
                if (active) setError('Không thể tải thông tin tour từ hệ thống.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [maTour, maLichKH]);

    // Chỉ đổi kích thước mảng hành khách khi số lượng từng loại thay đổi
    useEffect(() => {
        setPassengers(prev => [
            ...resizeByType(prev, bookingData.adults, 'NGUOI_LON'),
            ...resizeByType(prev, bookingData.children, 'TRE_EM'),
            ...resizeByType(prev, bookingData.babies, 'EM_BE')
        ]);
    }, [bookingData.adults, bookingData.children, bookingData.babies]);

    // Đồng bộ tên người đặt chính vào hành khách #1 nếu đang dùng tên mặc định
    useEffect(() => {
        const fullName = `${bookingData.lastName.trim()} ${bookingData.firstName.trim()}`.trim();
        if (!fullName) return;
        setPassengers(prev =>
            prev.map((p, idx) => (idx === 0 ? { ...p, hoTen: fullName } : p))
        );
    }, [bookingData.firstName, bookingData.lastName]);

    const maxSeats = lichKH?.soChoConLai ?? 0;
    const totalGuests = bookingData.adults + bookingData.children + bookingData.babies;

    const prices = useMemo(() => {
        const adult = Number(tour?.giaNguoiLon) || 0;
        const child = Number(tour?.giaTreEm ?? adult * 0.75) || 0;
        const baby = Number(tour?.giaEmBe ?? adult * 0.25) || 0;
        return { adult, child, baby };
    }, [tour]);

    const totalAmount = useMemo(() => {
        const tourCost =
            bookingData.adults * prices.adult +
            bookingData.children * prices.child +
            bookingData.babies * prices.baby;

        const addOnsCost =
            (bookingData.protectionPlan ? EXTRA_FEES.protectionPlan : 0) +
            (bookingData.flexibleAir ? EXTRA_FEES.flexibleAir : 0);

        return tourCost + addOnsCost;
    }, [bookingData, prices]);

    const handleFieldChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormError('');

        if (type === 'checkbox') {
            setBookingData(prev => ({ ...prev, [name]: checked }));
            return;
        }

        if (['rooms', 'adults', 'children', 'babies'].includes(name)) {
            const minAllowed = name === 'rooms' || name === 'adults' ? 1 : 0;
            let parsed = Math.max(minAllowed, parseInt(value, 10) || minAllowed);

            if (name !== 'rooms' && maxSeats > 0) {
                const otherSum =
                    (name === 'adults' ? 0 : bookingData.adults) +
                    (name === 'children' ? 0 : bookingData.children) +
                    (name === 'babies' ? 0 : bookingData.babies);
                parsed = Math.min(parsed, Math.max(minAllowed, maxSeats - otherSum));
            }

            setBookingData(prev => ({ ...prev, [name]: parsed }));
            return;
        }

        setBookingData(prev => ({ ...prev, [name]: value }));
    };

    const handlePassengerChange = (index, field, value) => {
        setFormError('');
        setPassengers(prev =>
            prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
        );
    };

    const validateBooking = () => {
        if (maxSeats <= 0 || totalGuests > maxSeats) {
            setFormError('Tổng số hành khách vượt quá số chỗ trống của lịch khởi hành.');
            setActiveStep(1);
            return false;
        }

        if (!bookingData.lastName.trim() || !bookingData.firstName.trim() || !bookingData.phone.trim()) {
            setFormError('Vui lòng nhập đầy đủ Họ, Tên và Số điện thoại của người đặt chính.');
            setActiveStep(4);
            return false;
        }

        if (passengers.some(p => !p.hoTen.trim() || !p.ngaySinh)) {
            setFormError('Vui lòng kiểm tra Họ tên và Ngày sinh của tất cả hành khách.');
            setActiveStep(4);
            return false;
        }

        return true;
    };

    const handleSubmitBooking = async () => {
        if (!validateBooking() || submitting) return;

        const numericPromo = Number(bookingData.promoCode.trim());
        const validMethods = ['CHUYEN_KHOAN', 'VNPAY', 'MOMO', 'ZALOPAY'];
        const apiPaymentMethod = validMethods.includes(bookingData.paymentMethod)
            ? bookingData.paymentMethod
            : 'CHUYEN_KHOAN';

        const payload = {
            maLichKH: Number(maLichKH),
            danhSachHanhKhach: passengers.map((p, index) => ({
                hoTen: p.hoTen.trim(),
                loaiHanhKhach: p.loaiHanhKhach,
                ngaySinh: p.ngaySinh,
                gioiTinh: p.gioiTinh || 'Nam',
                cccdHoChieu: p.cccdHoChieu.trim() || (index === 0 ? 'Chưa cung cấp' : '')
            })),
            maKhuyenMai: Number.isInteger(numericPromo) && numericPromo > 0 ? numericPromo : null,
            ghiChu: `Phòng: ${bookingData.rooms} (${bookingData.roomType}) | SĐT: ${bookingData.phone.trim()} | Email: ${bookingData.email.trim()}`,
            phuongThucThanhToan: apiPaymentMethod
        };

        try {
            setSubmitting(true);
            setFormError('');
            const res = await bookingApi.datTour(payload);
            const order = res.data;
            navigate(`/payment/${order.maDonHang}?method=${apiPaymentMethod}`);
        } catch (err) {
            const data = err.response?.data;
            const message =
                typeof data === 'string'
                    ? data
                    : data?.message ||
                      data?.error ||
                      (data ? JSON.stringify(data) : err.message) ||
                      'Không thể hoàn tất đặt tour. Vui lòng thử lại.';
            setFormError(`Lỗi: ${message}`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="booking-state">Đang tải thông tin tour và lịch khởi hành...</div>;
    }

    if (error || !tour || !lichKH) {
        return (
            <div className="booking-state booking-state--error">
                <p>{error || 'Không có dữ liệu đặt tour.'}</p>
                <Link to={maTour ? `/tour/${maTour}` : '/'} className="btn btn-outline">
                    Quay lại trang tour
                </Link>
            </div>
        );
    }

    const departureDateText = new Date(lichKH.ngayKhoiHanh).toLocaleDateString('vi-VN');
    const contactFullName = `${bookingData.lastName} ${bookingData.firstName}`.trim();

    return (
        <div className="booking-page">
            <div className="container booking-layout">
                <main className="booking-main">
                    <div className="booking-header">
                        <Link to={`/tour/${maTour}`} className="back-link">
                            ← Quay lại chi tiết tour
                        </Link>
                        <span className="booking-eyebrow">ONLINE RESERVATION • WWWTRAVEL</span>
                        <h1>Build Your Tour</h1>
                        <p className="subtitle">
                            Khởi hành ngày <strong>{departureDateText}</strong> · Còn <strong>{maxSeats}</strong> chỗ trống
                        </p>
                    </div>

                    <nav className="booking-steps-nav" aria-label="Các bước đặt tour">
                        {STEPS.map(step => (
                            <button
                                type="button"
                                key={step.id}
                                className={`step-tab ${activeStep === step.id ? 'active' : ''} ${activeStep > step.id ? 'completed' : ''}`}
                                onClick={() => setActiveStep(step.id)}
                            >
                                <span className="step-index">{step.id}</span>
                                <span className="step-label">{step.label}</span>
                            </button>
                        ))}
                    </nav>

                    {formError && (
                        <div className="booking-alert-error" role="alert">
                            {formError}
                        </div>
                    )}

                    <div className="booking-step-content">
                        {activeStep === 1 && (
                            <section className="step-section">
                                <h2>1. Rooming & Travelers</h2>
                                <p className="step-desc">
                                    Chọn số phòng, kiểu phòng và số lượng khách tham gia chuyến đi (tối đa {maxSeats} chỗ).
                                </p>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="rooms">Số lượng phòng</label>
                                        <select
                                            id="rooms"
                                            name="rooms"
                                            value={bookingData.rooms}
                                            onChange={handleFieldChange}
                                        >
                                            <option value={1}>1 Phòng</option>
                                            <option value={2}>2 Phòng</option>
                                            <option value={3}>3 Phòng</option>
                                            <option value={4}>4 Phòng</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="roomType">Kiểu phòng ưu tiên</label>
                                        <select
                                            id="roomType"
                                            name="roomType"
                                            value={bookingData.roomType}
                                            onChange={handleFieldChange}
                                        >
                                            <option value="DOUBLE_TWIN">Twin / Double Room</option>
                                            <option value="SINGLE">Single Room</option>
                                            <option value="TRIPLE">Triple Room</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="traveler-grid">
                                    <div className="form-group">
                                        <label htmlFor="adults">Người lớn (≥ 11 tuổi)</label>
                                        <input
                                            id="adults"
                                            type="number"
                                            name="adults"
                                            min="1"
                                            max={maxSeats}
                                            value={bookingData.adults}
                                            onChange={handleFieldChange}
                                        />
                                        <span className="price-hint">
                                            {prices.adult.toLocaleString('vi-VN')} đ / khách
                                        </span>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="children">Trẻ em (5 - 10 tuổi)</label>
                                        <input
                                            id="children"
                                            type="number"
                                            name="children"
                                            min="0"
                                            max={maxSeats}
                                            value={bookingData.children}
                                            onChange={handleFieldChange}
                                        />
                                        <span className="price-hint">
                                            {prices.child.toLocaleString('vi-VN')} đ / khách
                                        </span>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="babies">Em bé (&lt; 5 tuổi)</label>
                                        <input
                                            id="babies"
                                            type="number"
                                            name="babies"
                                            min="0"
                                            max={maxSeats}
                                            value={bookingData.babies}
                                            onChange={handleFieldChange}
                                        />
                                        <span className="price-hint">
                                            {prices.baby.toLocaleString('vi-VN')} đ / khách
                                        </span>
                                    </div>
                                </div>
                            </section>
                        )}

                        {activeStep === 2 && (
                            <section className="step-section">
                                <h2>2. Tour Customizations</h2>
                                <p className="step-desc">
                                    Hành trình đã được tối ưu sẵn theo lịch trình chuẩn. Bạn có thể chuyển sang bước tiếp theo để chọn chuyến bay, gói bảo vệ hoặc nhập thông tin khách.
                                </p>
                            </section>
                        )}

                        {activeStep === 3 && (
                            <section className="step-section">
                                <h2>3. Flights & Protection</h2>
                                <p className="step-desc">
                                    Bổ sung quyền lợi linh hoạt chuyến bay và gói bảo vệ kế hoạch du lịch.
                                </p>

                                <label className="custom-option">
                                    <input
                                        type="checkbox"
                                        name="flexibleAir"
                                        checked={bookingData.flexibleAir}
                                        onChange={handleFieldChange}
                                    />
                                    <div>
                                        <strong>Flexible Airfare (+{EXTRA_FEES.flexibleAir.toLocaleString('vi-VN')} đ)</strong>
                                        <p>Hỗ trợ thay đổi lịch trình bay linh hoạt hơn theo gói đặt.</p>
                                    </div>
                                </label>

                                <label className="custom-option">
                                    <input
                                        type="checkbox"
                                        name="protectionPlan"
                                        checked={bookingData.protectionPlan}
                                        onChange={handleFieldChange}
                                    />
                                    <div>
                                        <strong>Travel Protection Plan (+{EXTRA_FEES.protectionPlan.toLocaleString('vi-VN')} đ)</strong>
                                        <p>Tăng quyền lợi bảo vệ trước các tình huống phát sinh trước khởi hành.</p>
                                    </div>
                                </label>
                            </section>
                        )}

                        {activeStep === 4 && (
                            <section className="step-section">
                                <h2>4. Traveler Information</h2>
                                <p className="step-desc">
                                    Nhập thông tin liên hệ chính và chi tiết từng hành khách ({totalGuests} khách).
                                </p>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="lastName">Họ (Last Name) *</label>
                                        <input
                                            id="lastName"
                                            type="text"
                                            name="lastName"
                                            placeholder="Nguyễn"
                                            value={bookingData.lastName}
                                            onChange={handleFieldChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="firstName">Tên (First Name) *</label>
                                        <input
                                            id="firstName"
                                            type="text"
                                            name="firstName"
                                            placeholder="Minh Anh"
                                            value={bookingData.firstName}
                                            onChange={handleFieldChange}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="email">Email nhận xác nhận</label>
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            placeholder="minhanh@example.com"
                                            value={bookingData.email}
                                            onChange={handleFieldChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="phone">Số điện thoại *</label>
                                        <input
                                            id="phone"
                                            type="tel"
                                            name="phone"
                                            placeholder="0901234567"
                                            value={bookingData.phone}
                                            onChange={handleFieldChange}
                                        />
                                    </div>
                                </div>

                                <div className="passenger-list">
                                    <h3>Danh sách hành khách ({passengers.length})</h3>
                                    {passengers.map((passenger, idx) => (
                                        <div key={`${passenger.loaiHanhKhach}-${idx}`} className="passenger-card">
                                            <div className="passenger-card__header">
                                                <strong>Hành khách #{idx + 1}</strong>
                                                <span className="passenger-badge">
                                                    {PASSENGER_DEFAULTS[passenger.loaiHanhKhach].label}
                                                </span>
                                            </div>

                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Họ và tên *</label>
                                                    <input
                                                        type="text"
                                                        value={passenger.hoTen}
                                                        onChange={(e) => handlePassengerChange(idx, 'hoTen', e.target.value)}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label>Ngày sinh *</label>
                                                    <input
                                                        type="date"
                                                        value={passenger.ngaySinh}
                                                        onChange={(e) => handlePassengerChange(idx, 'ngaySinh', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Giới tính</label>
                                                    <select
                                                        value={passenger.gioiTinh}
                                                        onChange={(e) => handlePassengerChange(idx, 'gioiTinh', e.target.value)}
                                                    >
                                                        <option value="Nam">Nam</option>
                                                        <option value="Nữ">Nữ</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>CCCD / Hộ chiếu</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Số CCCD hoặc Hộ chiếu"
                                                        value={passenger.cccdHoChieu}
                                                        onChange={(e) => handlePassengerChange(idx, 'cccdHoChieu', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeStep === 5 && (
                            <section className="step-section">
                                <h2>5. Summary & Payment</h2>
                                <p className="step-desc">
                                    Kiểm tra lại thông tin chuyến đi, mã ưu đãi và phương thức thanh toán trước khi đặt.
                                </p>

                                <div className="summary-review">
                                    <div className="review-row">
                                        <span>Tour:</span>
                                        <strong>{tour.tenTour}</strong>
                                    </div>
                                    <div className="review-row">
                                        <span>Ngày khởi hành:</span>
                                        <span>{departureDateText}</span>
                                    </div>
                                    <div className="review-row">
                                        <span>Phòng & Khách:</span>
                                        <span>
                                            {bookingData.rooms} phòng · {bookingData.adults} người lớn, {bookingData.children} trẻ em, {bookingData.babies} em bé
                                        </span>
                                    </div>
                                    <div className="review-row">
                                        <span>Người liên hệ:</span>
                                        <span>
                                            {contactFullName || 'Chưa nhập'} ({bookingData.phone || 'Chưa có SĐT'})
                                        </span>
                                    </div>
                                    <div className="review-row total">
                                        <span>Tổng dự kiến:</span>
                                        <strong>{totalAmount.toLocaleString('vi-VN')} đ</strong>
                                    </div>
                                </div>

                                <div className="form-row" style={{ marginTop: '18px' }}>
                                    <div className="form-group">
                                        <label htmlFor="promoCode">Mã khuyến mãi (ID mã nếu có)</label>
                                        <input
                                            id="promoCode"
                                            type="text"
                                            name="promoCode"
                                            placeholder="Ví dụ: 1"
                                            value={bookingData.promoCode}
                                            onChange={handleFieldChange}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="paymentMethod">Phương thức thanh toán</label>
                                        <select
                                            id="paymentMethod"
                                            name="paymentMethod"
                                            value={bookingData.paymentMethod}
                                            onChange={handleFieldChange}
                                        >
                                            <option value="CHUYEN_KHOAN">Chuyển khoản ngân hàng</option>
                                            <option value="VNPAY">Thanh toán qua VNPAY</option>
                                            <option value="MOMO">Ví điện tử MoMo</option>
                                        </select>
                                    </div>
                                </div>
                            </section>
                        )}

                        <div className="step-actions">
                            {activeStep > 1 && (
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setActiveStep(prev => prev - 1)}
                                >
                                    ← Quay lại
                                </button>
                            )}

                            {activeStep < 5 ? (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setActiveStep(prev => prev + 1)}
                                >
                                    Tiếp tục →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-primary btn-pay"
                                    onClick={handleSubmitBooking}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Đang tạo đơn đặt tour...' : 'Hoàn tất & Thanh toán'}
                                </button>
                            )}
                        </div>
                    </div>
                </main>

                <aside className="booking-sidebar">
                    <div className="summary-card">
                        <img src={tour.hinhAnhChinh} alt={tour.tenTour} className="summary-image" />
                        <div className="summary-details">
                            <span className="summary-badge">KHỞI HÀNH {departureDateText}</span>
                            <h3>{tour.tenTour}</h3>
                            <p className="summary-meta">
                                📍 {tour.diemDen} · ⏱ {tour.thoiLuong}
                            </p>

                            <hr />

                            <div className="price-breakdown">
                                <div className="price-row">
                                    <span>Người lớn × {bookingData.adults}</span>
                                    <span>{(bookingData.adults * prices.adult).toLocaleString('vi-VN')} đ</span>
                                </div>

                                {bookingData.children > 0 && (
                                    <div className="price-row">
                                        <span>Trẻ em × {bookingData.children}</span>
                                        <span>{(bookingData.children * prices.child).toLocaleString('vi-VN')} đ</span>
                                    </div>
                                )}

                                {bookingData.babies > 0 && (
                                    <div className="price-row">
                                        <span>Em bé × {bookingData.babies}</span>
                                        <span>{(bookingData.babies * prices.baby).toLocaleString('vi-VN')} đ</span>
                                    </div>
                                )}

                                {bookingData.flexibleAir && (
                                    <div className="price-row">
                                        <span>Flexible Airfare</span>
                                        <span>{EXTRA_FEES.flexibleAir.toLocaleString('vi-VN')} đ</span>
                                    </div>
                                )}

                                {bookingData.protectionPlan && (
                                    <div className="price-row">
                                        <span>Travel Protection Plan</span>
                                        <span>{EXTRA_FEES.protectionPlan.toLocaleString('vi-VN')} đ</span>
                                    </div>
                                )}
                            </div>

                            <hr />

                            <div className="price-total">
                                <span>Tổng cộng</span>
                                <strong>{totalAmount.toLocaleString('vi-VN')} đ</strong>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}