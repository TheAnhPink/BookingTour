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

function createPassenger(type, index, defaults = {}) {
    const labelMap = {
        NGUOI_LON: `Người lớn ${index}`,
        TRE_EM: `Trẻ em ${index}`,
        EM_BE: `Em bé ${index}`
    };
    const birthMap = {
        NGUOI_LON: '1992-01-01',
        TRE_EM: '2016-01-01',
        EM_BE: '2024-01-01'
    };

    return {
        hoTen: defaults.hoTen ?? labelMap[type],
        loaiHanhKhach: type,
        ngaySinh: defaults.ngaySinh ?? birthMap[type],
        gioiTinh: defaults.gioiTinh ?? 'Nam',
        cccdHoChieu: defaults.cccdHoChieu ?? ''
    };
}

function syncPassengerList(currentList, adults, children, babies, leadInfo) {
    const byType = {
        NGUOI_LON: currentList.filter(p => p.loaiHanhKhach === 'NGUOI_LON'),
        TRE_EM: currentList.filter(p => p.loaiHanhKhach === 'TRE_EM'),
        EM_BE: currentList.filter(p => p.loaiHanhKhach === 'EM_BE')
    };

    const nextAdults = Array.from({ length: adults }, (_, idx) => {
        const existing = byType.NGUOI_LON[idx];
        if (idx === 0) {
            return {
                hoTen: leadInfo.fullName || existing?.hoTen || 'Người lớn 1',
                loaiHanhKhach: 'NGUOI_LON',
                ngaySinh: leadInfo.birthDate || existing?.ngaySinh || '1992-01-01',
                gioiTinh: leadInfo.gender || existing?.gioiTinh || 'Nam',
                cccdHoChieu: leadInfo.cccd || existing?.cccdHoChieu || ''
            };
        }
        return existing || createPassenger('NGUOI_LON', idx + 1);
    });

    const nextChildren = Array.from({ length: children }, (_, idx) =>
        byType.TRE_EM[idx] || createPassenger('TRE_EM', idx + 1)
    );

    const nextBabies = Array.from({ length: babies }, (_, idx) =>
        byType.EM_BE[idx] || createPassenger('EM_BE', idx + 1)
    );

    return [...nextAdults, ...nextChildren, ...nextBabies];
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
    const [activeStep, setActiveStep] = useState(1);

    const [bookingData, setBookingData] = useState({
        rooms: 1,
        roomType: 'DOUBLE_TWIN',
        adults: 1,
        children: 0,
        babies: 0,
        extensions: false,
        protectionPlan: false,
        flexibleAir: false,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        cccd: '',
        birthDate: '1992-01-01',
        gender: 'Nam',
        paymentMethod: 'CHUYEN_KHOAN',
        promoCode: ''
    });

    const [passengers, setPassengers] = useState(() => [
        createPassenger('NGUOI_LON', 1)
    ]);

    useEffect(() => {
        if (!maLichKH) {
            setError('Không tìm thấy lịch khởi hành cho chuyến đi này.');
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);
        setError(null);

        axiosClient.get(`/tour/${maTour}`)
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

    useEffect(() => {
        const fullName = `${bookingData.lastName.trim()} ${bookingData.firstName.trim()}`.trim();
        setPassengers(prev =>
            syncPassengerList(
                prev,
                bookingData.adults,
                bookingData.children,
                bookingData.babies,
                {
                    fullName,
                    birthDate: bookingData.birthDate,
                    gender: bookingData.gender,
                    cccd: bookingData.cccd
                }
            )
        );
    }, [
        bookingData.adults,
        bookingData.children,
        bookingData.babies,
        bookingData.firstName,
        bookingData.lastName,
        bookingData.birthDate,
        bookingData.gender,
        bookingData.cccd
    ]);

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

        if (type === 'checkbox') {
            setBookingData(prev => ({ ...prev, [name]: checked }));
            return;
        }

        if (name === 'rooms' || name === 'adults' || name === 'children' || name === 'babies') {
            const minAllowed = name === 'rooms' || name === 'adults' ? 1 : 0;
            let parsed = Math.max(minAllowed, parseInt(value, 10) || minAllowed);

            if (name !== 'rooms' && maxSeats > 0) {
                const otherSum =
                    (name === 'adults' ? 0 : bookingData.adults) +
                    (name === 'children' ? 0 : bookingData.children) +
                    (name === 'babies' ? 0 : bookingData.babies);
                const maxForField = Math.max(minAllowed, maxSeats - otherSum);
                parsed = Math.min(parsed, maxForField);
            }

            setBookingData(prev => ({ ...prev, [name]: parsed }));
            return;
        }

        setBookingData(prev => ({ ...prev, [name]: value }));
    };

    const handlePassengerChange = (index, field, value) => {
        setPassengers(prev =>
            prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
        );

        if (index === 0) {
            if (field === 'ngaySinh') {
                setBookingData(prev => ({ ...prev, birthDate: value }));
            } else if (field === 'gioiTinh') {
                setBookingData(prev => ({ ...prev, gender: value }));
            } else if (field === 'cccdHoChieu') {
                setBookingData(prev => ({ ...prev, cccd: value }));
            }
        }
    };

    const validateBooking = () => {
        if (maxSeats <= 0 || totalGuests > maxSeats) {
            alert('Tổng số hành khách vượt quá số chỗ trống của lịch khởi hành.');
            setActiveStep(1);
            return false;
        }

        if (!bookingData.lastName.trim() || !bookingData.firstName.trim() || !bookingData.phone.trim()) {
            alert('Vui lòng nhập đầy đủ Họ, Tên và Số điện thoại của người đặt chính.');
            setActiveStep(4);
            return false;
        }

        const missingName = passengers.some(p => !p.hoTen.trim() || !p.ngaySinh);
        if (missingName) {
            alert('Vui lòng kiểm tra Họ tên và Ngày sinh của tất cả hành khách.');
            setActiveStep(4);
            return false;
        }

        return true;
    };

    const handleSubmitBooking = async () => {
        if (!validateBooking() || submitting) return;

        const rawPromo = bookingData.promoCode.trim();
        const numericPromo = rawPromo ? Number(rawPromo) : null;

        const formattedPassengers = passengers.map((p, index) => ({
            hoTen: p.hoTen.trim(),
            loaiHanhKhach: p.loaiHanhKhach,
            ngaySinh: p.ngaySinh,
            gioiTinh: p.gioiTinh || 'Nam',
            cccdHoChieu: p.cccdHoChieu.trim() || (index === 0 ? 'Chưa cung cấp' : '')
        }));

        const validMethods = ['CHUYEN_KHOAN', 'VNPAY', 'MOMO', 'ZALOPAY'];
        const apiPaymentMethod = validMethods.includes(bookingData.paymentMethod)
            ? bookingData.paymentMethod
            : 'CHUYEN_KHOAN';

        const payload = {
            maLichKH: Number(maLichKH),
            danhSachHanhKhach: formattedPassengers,
            maKhuyenMai: Number.isInteger(numericPromo) && numericPromo > 0 ? numericPromo : null,
            ghiChu: `Phòng: ${bookingData.rooms} (${bookingData.roomType}) | SĐT: ${bookingData.phone.trim()} | Email: ${bookingData.email.trim()}`,
            phuongThucThanhToan: apiPaymentMethod
        };

        try {
            setSubmitting(true);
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
            alert(`Lỗi: ${message}`);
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
                                    Tùy chỉnh hành trình trước hoặc sau tour theo nhu cầu nghỉ dưỡng của bạn.
                                </p>

                                <label className="custom-option">
                                    <input
                                        type="checkbox"
                                        name="extensions"
                                        checked={bookingData.extensions}
                                        onChange={handleFieldChange}
                                    />
                                    <div>
                                        <strong>Pre and Post Extensions</strong>
                                        <p>Ghi nhận yêu cầu ở thêm đêm trước hoặc sau lịch trình tour chính.</p>
                                    </div>
                                </label>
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
                                                    {passenger.loaiHanhKhach === 'NGUOI_LON'
                                                        ? 'Người lớn'
                                                        : passenger.loaiHanhKhach === 'TRE_EM'
                                                            ? 'Trẻ em'
                                                            : 'Em bé'}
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
                                            {`${bookingData.lastName} ${bookingData.firstName}`.trim() || 'Chưa nhập'} ({bookingData.phone || 'Chưa có SĐT'})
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