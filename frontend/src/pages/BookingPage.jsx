import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { tourApi } from '../api/tour/tourApi';
import { bookingApi } from '../api/booking/bookingApi';
import { dealApi } from '../api/deals/dealApi';
import { useAuth } from '../context/AuthContext';
import { useGioHang, useXoaKhoiGio } from '../hooks/useGioHang';
import '../styles/booking.css';

const STEPS = [
    { id: 1, label: 'Số lượng khách & Phòng' },
    { id: 2, label: 'Thông tin hành khách' },
    { id: 3, label: 'Xác nhận & Thanh toán' }
];

const PASSENGER_DEFAULTS = {
    NGUOI_LON: { label: 'Người lớn', birthDate: '1992-01-01' },
    TRE_EM: { label: 'Trẻ em', birthDate: '2016-01-01' },
    EM_BE: { label: 'Em bé', birthDate: '2024-01-01' }
};

function normalizeDateInput(raw) {
    if (!raw) return '';
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(raw).trim());
    return match ? match[1] : '';
}

function splitFullName(hoTen = '') {
    const parts = String(hoTen).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return { lastName: '', firstName: '' };
    if (parts.length === 1) return { lastName: parts[0], firstName: parts[0] };
    return {
        lastName: parts[0],
        firstName: parts.slice(1).join(' ')
    };
}

function createPassenger(type, index, overrides = {}) {
    const cfg = PASSENGER_DEFAULTS[type];
    return {
        hoTen: overrides.hoTen ?? '',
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
                hoTen: existing?.hoTen || leadOverrides.hoTen || '',
                loaiHanhKhach: type,
                ngaySinh: existing?.ngaySinh || leadOverrides.ngaySinh || PASSENGER_DEFAULTS[type].birthDate,
                gioiTinh: existing?.gioiTinh || leadOverrides.gioiTinh || 'Nam',
                cccdHoChieu: existing?.cccdHoChieu || leadOverrides.cccdHoChieu || ''
            };
        }
        return existing || createPassenger(type, idx + 1);
    });
}

function isPastDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || '').trim())) return false;
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
        today.getDate()
    ).padStart(2, '0')}`;
    return dateStr < todayStr;
}

const fieldErrorStyle = {
    color: '#dc2626',
    fontSize: 12.5,
    fontWeight: 500,
    marginTop: 4,
    display: 'block'
};

const invalidInputStyle = {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2'
};

function formatPromoDiscountLabel(promo) {
    const isPercent =
        promo.loaiGiamGia === 'PHAN_TRAM' ||
        String(promo.loaiGiamGia).toLowerCase().includes('phần trăm');
    if (isPercent) {
        const cap = promo.giamToiDa
            ? `, tối đa ${Number(promo.giamToiDa).toLocaleString('vi-VN')} đ`
            : '';
        return `Giảm ${promo.giaTriGiam}%${cap}`;
    }
    return `Giảm ${Number(promo.giaTriGiam || 0).toLocaleString('vi-VN')} đ`;
}

export default function BookingPage() {
    const { id: maTour } = useParams();
    const [searchParams] = useSearchParams();
    const maLichKH = searchParams.get('maLichKH');
    const initialPromoParam = searchParams.get('maKhuyenMai') || '';
    const navigate = useNavigate();
    const { user } = useAuth();
    const { data: gioHang = [] } = useGioHang();
    const xoaKhoiGioMut = useXoaKhoiGio();

    const [tour, setTour] = useState(null);
    const [lichKH, setLichKH] = useState(null);
    const [activePromos, setActivePromos] = useState([]);
    const [promoSearch, setPromoSearch] = useState('');
    const [bookerIsFirst, setBookerIsFirst] = useState(true);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [activeStep, setActiveStep] = useState(1);

    const [bookingData, setBookingData] = useState(() => {
        const { lastName, firstName } = splitFullName(user?.hoTen || '');
        const initAdults = Math.max(1, parseInt(searchParams.get('adults') || '1', 10) || 1);
        const initChildren = Math.max(0, parseInt(searchParams.get('children') || '0', 10) || 0);
        const initBabies = Math.max(0, parseInt(searchParams.get('babies') || '0', 10) || 0);
        return {
            rooms: 1,
            roomType: 'DOUBLE_TWIN',
            adults: initAdults,
            children: initChildren,
            babies: initBabies,
            firstName,
            lastName,
            email: user?.email || '',
            phone: user?.soDienThoai || '',
            paymentMethod: 'CHUYEN_KHOAN',
            promoCode: initialPromoParam,
            ghiChu: ''
        };
    });

    const [passengers, setPassengers] = useState(() => [
        createPassenger('NGUOI_LON', 1, {
            hoTen: user?.hoTen || '',
            ngaySinh: normalizeDateInput(user?.ngaySinh) || PASSENGER_DEFAULTS.NGUOI_LON.birthDate,
            cccdHoChieu: user?.cccdHoChieu || ''
        })
    ]);

    // Tự động điền thông tin người đặt khi user đăng nhập sẵn
    useEffect(() => {
        if (!user) return;
        const { lastName, firstName } = splitFullName(user.hoTen || '');
        setBookingData(prev => ({
            ...prev,
            lastName: prev.lastName || lastName,
            firstName: prev.firstName || firstName,
            email: prev.email || user.email || '',
            phone: prev.phone || user.soDienThoai || ''
        }));
    }, [user]);

    // Tải chi tiết tour & lịch khởi hành
    useEffect(() => {
        if (!maLichKH) {
            setError('Không tìm thấy lịch khởi hành cho chuyến đi này.');
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);
        setError(null);

        tourApi
            .getTourById(maTour)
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

    // Tải danh sách khuyến mãi đang hiệu lực để người dùng chọn hoặc tìm kiếm
    useEffect(() => {
        let active = true;
        dealApi
            .getActiveDeals()
            .then(res => {
                if (!active) return;
                const raw = Array.isArray(res?.data) ? res.data : [];
                const nowMs = Date.now();
                const valid = raw.filter(km => {
                    if (km.ngayBatDau && nowMs < new Date(km.ngayBatDau).getTime()) return false;
                    if (km.ngayKetThuc && nowMs > new Date(km.ngayKetThuc).getTime()) return false;
                    return Number(km.giaTriGiam || 0) > 0;
                });
                setActivePromos(valid);
            })
            .catch(() => {
                if (active) setActivePromos([]);
            });

        return () => {
            active = false;
        };
    }, []);

    // Đồng bộ danh sách hành khách theo số lượng khách
    useEffect(() => {
        const contactName = `${bookingData.lastName.trim()} ${bookingData.firstName.trim()}`.trim();
        const leadOverrides = bookerIsFirst
            ? {
                  hoTen: contactName,
                  ngaySinh: normalizeDateInput(user?.ngaySinh) || PASSENGER_DEFAULTS.NGUOI_LON.birthDate,
                  cccdHoChieu: user?.cccdHoChieu || ''
              }
            : null;

        setPassengers(prev => [
            ...resizeByType(prev, bookingData.adults, 'NGUOI_LON', leadOverrides),
            ...resizeByType(prev, bookingData.children, 'TRE_EM'),
            ...resizeByType(prev, bookingData.babies, 'EM_BE')
        ]);
    }, [bookingData.adults, bookingData.children, bookingData.babies]);

    // Khi bật "Người đặt là hành khách #1", đồng bộ tên người đặt vào hành khách #1
    useEffect(() => {
        if (!bookerIsFirst) return;
        const fullName = `${bookingData.lastName.trim()} ${bookingData.firstName.trim()}`.trim();
        if (!fullName) return;
        setPassengers(prev =>
            prev.map((p, idx) => (idx === 0 ? { ...p, hoTen: fullName } : p))
        );
    }, [bookingData.firstName, bookingData.lastName, bookerIsFirst]);

    const handleToggleBookerIsFirst = (checked) => {
        setBookerIsFirst(checked);
        const fullName = `${bookingData.lastName.trim()} ${bookingData.firstName.trim()}`.trim();
        setPassengers(prev =>
            prev.map((p, idx) => {
                if (idx !== 0 || p.loaiHanhKhach !== 'NGUOI_LON') return p;
                if (checked) {
                    return {
                        ...p,
                        hoTen: fullName,
                        ngaySinh: normalizeDateInput(user?.ngaySinh) || p.ngaySinh,
                        cccdHoChieu: user?.cccdHoChieu || p.cccdHoChieu
                    };
                }
                return {
                    ...p,
                    hoTen: '',
                    cccdHoChieu: ''
                };
            })
        );
    };

    const maxSeats = lichKH?.soChoConLai ?? 0;
    const totalGuests = bookingData.adults + bookingData.children + bookingData.babies;

    const prices = useMemo(() => {
        const adult = Number(tour?.giaNguoiLon) || 0;
        const child = Number(tour?.giaTreEm ?? adult * 0.75) || 0;
        const baby = Number(tour?.giaEmBe ?? adult * 0.25) || 0;
        return { adult, child, baby };
    }, [tour]);

    const subtotalAmount = useMemo(() => {
        return (
            bookingData.adults * prices.adult +
            bookingData.children * prices.child +
            bookingData.babies * prices.baby
        );
    }, [bookingData.adults, bookingData.children, bookingData.babies, prices]);

    // Lọc danh sách khuyến mãi theo ô tìm kiếm (tìm theo mã ID hoặc tên chương trình)
    const filteredPromos = useMemo(() => {
        const q = promoSearch.trim().toLowerCase();
        if (!q) return activePromos;
        return activePromos.filter(km => {
            const idStr = String(km.maKhuyenMai);
            const nameStr = (km.tenChuongTrinh || '').toLowerCase();
            return idStr === q || idStr.includes(q) || nameStr.includes(q);
        });
    }, [activePromos, promoSearch]);

    const selectedPromo = useMemo(() => {
        const idNum = Number(String(bookingData.promoCode || '').trim());
        if (!Number.isInteger(idNum) || idNum <= 0) return null;
        return activePromos.find(km => Number(km.maKhuyenMai) === idNum) || null;
    }, [activePromos, bookingData.promoCode]);

    const discountAmount = useMemo(() => {
        if (!selectedPromo || subtotalAmount <= 0) return 0;
        const isPercent =
            selectedPromo.loaiGiamGia === 'PHAN_TRAM' ||
            String(selectedPromo.loaiGiamGia).toLowerCase().includes('phần trăm');
        let discount = 0;
        if (isPercent) {
            discount = Math.round((subtotalAmount * Number(selectedPromo.giaTriGiam || 0)) / 100);
            if (selectedPromo.giamToiDa && discount > Number(selectedPromo.giamToiDa)) {
                discount = Number(selectedPromo.giamToiDa);
            }
        } else {
            discount = Number(selectedPromo.giaTriGiam || 0);
        }
        return Math.min(discount, subtotalAmount);
    }, [selectedPromo, subtotalAmount]);

    const finalAmount = Math.max(0, subtotalAmount - discountAmount);

    const clearFieldError = (key) => {
        setFieldErrors(prev => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const handleFieldChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormError('');
        clearFieldError(name);
        if (['adults', 'children', 'babies'].includes(name)) {
            clearFieldError('seats');
        }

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

    // Khi gõ tìm kiếm khuyến mãi, nếu khớp đúng 1 mã ID thì tự chọn luôn
    const handlePromoSearchChange = (e) => {
        const val = e.target.value;
        setPromoSearch(val);
        const trimmed = val.trim();
        if (!trimmed) return;
        const exactById = activePromos.find(km => String(km.maKhuyenMai) === trimmed);
        if (exactById) {
            setBookingData(prev => ({ ...prev, promoCode: String(exactById.maKhuyenMai) }));
        }
    };

    const handlePassengerChange = (index, field, value) => {
        setFormError('');
        clearFieldError(`p_${index}_${field}`);
        setPassengers(prev =>
            prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
        );
    };

    const validateStep1 = () => {
        const errs = {};
        if (bookingData.adults < 1) {
            errs.adults = 'Cần ít nhất 1 người lớn.';
        }
        if (maxSeats <= 0) {
            errs.seats = 'Lịch khởi hành này đã hết chỗ.';
        } else if (totalGuests > maxSeats) {
            errs.seats = `Tổng số hành khách (${totalGuests}) vượt quá số chỗ trống (${maxSeats} chỗ).`;
        }

        if (Object.keys(errs).length > 0) {
            setFieldErrors(prev => ({ ...prev, ...errs }));
            setFormError(errs.seats || errs.adults || 'Vui lòng kiểm tra lại số lượng hành khách.');
            return false;
        }
        setFormError('');
        return true;
    };

    const validateStep2 = () => {
        const errs = {};
        const last = bookingData.lastName.trim();
        const first = bookingData.firstName.trim();
        const email = bookingData.email.trim();
        const phone = bookingData.phone.trim();

        if (!last) {
            errs.lastName = 'Vui lòng nhập họ của người đặt.';
        } else if (!/^[\p{L}\s]+$/u.test(last)) {
            errs.lastName = 'Họ chỉ được chứa chữ cái và khoảng trắng.';
        }

        if (!first) {
            errs.firstName = 'Vui lòng nhập tên của người đặt.';
        } else if (!/^[\p{L}\s]+$/u.test(first)) {
            errs.firstName = 'Tên chỉ được chứa chữ cái và khoảng trắng.';
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errs.email = 'Email không đúng định dạng.';
        }

        if (!phone) {
            errs.phone = 'Vui lòng nhập số điện thoại liên hệ.';
        } else if (!/^0[0-9]{9}$/.test(phone)) {
            errs.phone = 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.';
        }

        passengers.forEach((p, idx) => {
            const name = (p.hoTen || '').trim();
            if (name.length < 2 || !/^[\p{L}\s]+$/u.test(name)) {
                errs[`p_${idx}_hoTen`] = 'Họ tên phải có ít nhất 2 ký tự và chỉ chứa chữ cái.';
            }

            if (!p.ngaySinh || !isPastDate(p.ngaySinh)) {
                errs[`p_${idx}_ngaySinh`] = 'Vui lòng chọn ngày sinh hợp lệ trong quá khứ.';
            }

            const cccd = (p.cccdHoChieu || '').trim().toUpperCase();
            if (p.loaiHanhKhach === 'NGUOI_LON' && !cccd) {
                errs[`p_${idx}_cccdHoChieu`] = 'Người lớn bắt buộc nhập CCCD (12 số) hoặc Hộ chiếu.';
            } else if (cccd && !/^([0-9]{12}|[A-Z][0-9]{7,8})$/.test(cccd)) {
                errs[`p_${idx}_cccdHoChieu`] = 'CCCD phải gồm 12 chữ số hoặc Hộ chiếu dạng 1 chữ cái + 7-8 số.';
            }
        });

        if (Object.keys(errs).length > 0) {
            setFieldErrors(errs);
            setFormError('Vui lòng kiểm tra và sửa các ô bị báo lỗi bên dưới trước khi tiếp tục.');
            return false;
        }

        setFieldErrors({});
        setFormError('');
        return true;
    };

    const handleNextStep = () => {
        if (activeStep === 1) {
            if (!validateStep1()) return;
            setActiveStep(2);
            return;
        }
        if (activeStep === 2) {
            if (!validateStep2()) return;
            setActiveStep(3);
        }
    };

    const handleGoToStep = (targetStep) => {
        // Quay lại bước trước luôn được phép
        if (targetStep <= activeStep) {
            setFormError('');
            setActiveStep(targetStep);
            return;
        }
        // Không cho nhảy sang bước tiếp theo nếu bước hiện tại còn lỗi
        if (activeStep === 1 && !validateStep1()) return;
        if (targetStep >= 3 && !validateStep2()) {
            setActiveStep(2);
            return;
        }
        setActiveStep(targetStep);
    };

    const validateBooking = () => {
        if (!validateStep1()) {
            setActiveStep(1);
            return false;
        }
        if (!validateStep2()) {
            setActiveStep(2);
            return false;
        }
        return true;
    };

    const handleSubmitBooking = async () => {
        if (!validateBooking() || submitting) return;

        const numericPromo = Number(String(bookingData.promoCode || '').trim());
        const validMethods = ['CHUYEN_KHOAN', 'VNPAY', 'MOMO', 'ZALOPAY'];
        const apiPaymentMethod = validMethods.includes(bookingData.paymentMethod)
            ? bookingData.paymentMethod
            : 'CHUYEN_KHOAN';

        const noteParts = [
            `Phòng: ${bookingData.rooms} (${bookingData.roomType})`,
            `SĐT: ${bookingData.phone.trim()}`,
            bookingData.email.trim() ? `Email: ${bookingData.email.trim()}` : '',
            bookingData.ghiChu.trim() ? `Ghi chú: ${bookingData.ghiChu.trim()}` : ''
        ].filter(Boolean);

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
            ghiChu: noteParts.join(' | '),
            phuongThucThanhToan: apiPaymentMethod
        };

        try {
            setSubmitting(true);
            setFormError('');
            const res = await bookingApi.datTour(payload);
            const order = res.data;

            // Xóa lịch khởi hành vừa đặt khỏi giỏ hàng (nếu có) và cập nhật badge giỏ hàng trên Header
            const maLichSo = Number(maLichKH);
            if (gioHang.some((item) => Number(item.maLichKhoiHanh) === maLichSo)) {
                try {
                    await xoaKhoiGioMut.mutateAsync(maLichSo);
                } catch {
                    // Không chặn luồng chuyển sang trang thanh toán nếu giỏ đã trống
                }
            }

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

    if (!user) {
        return (
            <div className="booking-state">
                <h2 style={{ marginBottom: 8, color: '#0f172a' }}>Vui lòng đăng nhập để đặt tour</h2>
                <p style={{ color: '#64748b', marginBottom: 16 }}>
                    Khi chưa đăng nhập, bạn chỉ có thể xem thông tin và thêm tour vào giỏ hàng. Hãy đăng nhập để tiến hành đặt tour nhé!
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                            window.dispatchEvent(
                                new CustomEvent('open-auth-modal', {
                                    detail: { tab: 'login' },
                                })
                            )
                        }
                    >
                        Đăng nhập ngay
                    </button>
                    <Link to={maTour ? `/tour/${maTour}` : '/'} className="btn btn-outline">
                        Quay lại trang tour
                    </Link>
                </div>
            </div>
        );
    }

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
                        <span className="booking-eyebrow">ĐẶT TOUR TRỰC TUYẾN • WWWTRAVEL</span>
                        <h1>Đặt Hành Trình Của Bạn</h1>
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
                                onClick={() => handleGoToStep(step.id)}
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
                                <h2>1. Số lượng khách & Phòng</h2>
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
                                            <option value="DOUBLE_TWIN">Phòng Đôi (Twin / Double)</option>
                                            <option value="SINGLE">Phòng Đơn (Single)</option>
                                            <option value="TRIPLE">Phòng Ba (Triple)</option>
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
                                {(fieldErrors.adults || fieldErrors.seats) && (
                                    <span style={fieldErrorStyle}>
                                        {fieldErrors.seats || fieldErrors.adults}
                                    </span>
                                )}
                            </section>
                        )}

                        {activeStep === 2 && (
                            <section className="step-section">
                                <h2>2. Thông tin hành khách</h2>
                                <p className="step-desc">
                                    Nhập thông tin liên hệ chính và chi tiết từng hành khách ({totalGuests} khách).
                                </p>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="lastName">Họ *</label>
                                        <input
                                            id="lastName"
                                            type="text"
                                            name="lastName"
                                            placeholder="Nguyễn"
                                            value={bookingData.lastName}
                                            onChange={handleFieldChange}
                                            style={fieldErrors.lastName ? invalidInputStyle : undefined}
                                        />
                                        {fieldErrors.lastName && <span style={fieldErrorStyle}>{fieldErrors.lastName}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="firstName">Tên *</label>
                                        <input
                                            id="firstName"
                                            type="text"
                                            name="firstName"
                                            placeholder="Minh Anh"
                                            value={bookingData.firstName}
                                            onChange={handleFieldChange}
                                            style={fieldErrors.firstName ? invalidInputStyle : undefined}
                                        />
                                        {fieldErrors.firstName && <span style={fieldErrorStyle}>{fieldErrors.firstName}</span>}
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
                                            style={fieldErrors.email ? invalidInputStyle : undefined}
                                        />
                                        {fieldErrors.email && <span style={fieldErrorStyle}>{fieldErrors.email}</span>}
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
                                            style={fieldErrors.phone ? invalidInputStyle : undefined}
                                        />
                                        {fieldErrors.phone && <span style={fieldErrorStyle}>{fieldErrors.phone}</span>}
                                    </div>
                                </div>

                                {bookingData.adults > 0 && (
                                    <label
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            margin: '12px 0 6px',
                                            fontSize: 14,
                                            fontWeight: 600,
                                            color: '#0f172a',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={bookerIsFirst}
                                            onChange={(e) => handleToggleBookerIsFirst(e.target.checked)}
                                        />
                                        <span>Người đặt là hành khách #1 (bỏ chọn nếu bạn đặt hộ người khác)</span>
                                    </label>
                                )}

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
                                                        placeholder="Nhập họ tên hành khách"
                                                        value={passenger.hoTen}
                                                        onChange={(e) => handlePassengerChange(idx, 'hoTen', e.target.value)}
                                                        style={fieldErrors[`p_${idx}_hoTen`] ? invalidInputStyle : undefined}
                                                    />
                                                    {fieldErrors[`p_${idx}_hoTen`] && (
                                                        <span style={fieldErrorStyle}>{fieldErrors[`p_${idx}_hoTen`]}</span>
                                                    )}
                                                </div>
                                                <div className="form-group">
                                                    <label>Ngày sinh *</label>
                                                    <input
                                                        type="date"
                                                        value={passenger.ngaySinh}
                                                        onChange={(e) => handlePassengerChange(idx, 'ngaySinh', e.target.value)}
                                                        style={fieldErrors[`p_${idx}_ngaySinh`] ? invalidInputStyle : undefined}
                                                    />
                                                    {fieldErrors[`p_${idx}_ngaySinh`] && (
                                                        <span style={fieldErrorStyle}>{fieldErrors[`p_${idx}_ngaySinh`]}</span>
                                                    )}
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
                                                        <option value="Khác">Khác</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>
                                                        CCCD / Hộ chiếu {passenger.loaiHanhKhach === 'NGUOI_LON' ? '*' : '(không bắt buộc)'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        placeholder={
                                                            passenger.loaiHanhKhach === 'NGUOI_LON'
                                                                ? '12 chữ số CCCD hoặc số Hộ chiếu'
                                                                : 'Để trống nếu chưa có'
                                                        }
                                                        value={passenger.cccdHoChieu}
                                                        onChange={(e) => handlePassengerChange(idx, 'cccdHoChieu', e.target.value)}
                                                        style={fieldErrors[`p_${idx}_cccdHoChieu`] ? invalidInputStyle : undefined}
                                                    />
                                                    {fieldErrors[`p_${idx}_cccdHoChieu`] && (
                                                        <span style={fieldErrorStyle}>{fieldErrors[`p_${idx}_cccdHoChieu`]}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeStep === 3 && (
                            <section className="step-section">
                                <h2>3. Xác nhận & Thanh toán</h2>
                                <p className="step-desc">
                                    Kiểm tra lại thông tin chuyến đi, chọn mã khuyến mãi, thêm ghi chú và chọn phương thức thanh toán.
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
                                    {discountAmount > 0 && (
                                        <div className="review-row">
                                            <span>Giảm giá khuyến mãi:</span>
                                            <strong style={{ color: '#15803d' }}>
                                                -{discountAmount.toLocaleString('vi-VN')} đ
                                            </strong>
                                        </div>
                                    )}
                                    <div className="review-row total">
                                        <span>Tổng thanh toán dự kiến:</span>
                                        <strong>{finalAmount.toLocaleString('vi-VN')} đ</strong>
                                    </div>
                                </div>

                                {/* Chọn hoặc tìm kiếm mã khuyến mãi */}
                                <div className="form-row" style={{ marginTop: '18px' }}>
                                    <div className="form-group">
                                        <label htmlFor="promoSearch">Tìm mã khuyến mãi (theo mã số hoặc tên)</label>
                                        <input
                                            id="promoSearch"
                                            type="text"
                                            placeholder="Nhập mã (VD: 1) hoặc tên ưu đãi..."
                                            value={promoSearch}
                                            onChange={handlePromoSearchChange}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="promoCode">Chọn khuyến mãi áp dụng</label>
                                        <select
                                            id="promoCode"
                                            name="promoCode"
                                            value={bookingData.promoCode}
                                            onChange={handleFieldChange}
                                        >
                                            <option value="">-- Không áp dụng khuyến mãi --</option>
                                            {filteredPromos.map(km => (
                                                <option key={km.maKhuyenMai} value={String(km.maKhuyenMai)}>
                                                    #{km.maKhuyenMai} · {km.tenChuongTrinh} ({formatPromoDiscountLabel(km)})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {selectedPromo && (
                                    <div
                                        style={{
                                            marginTop: 10,
                                            padding: '10px 14px',
                                            borderRadius: 8,
                                            background: '#f0fdf4',
                                            border: '1px solid #bbf7d0',
                                            color: '#166534',
                                            fontSize: 13.5,
                                            fontWeight: 600
                                        }}
                                    >
                                        Đang áp dụng: #{selectedPromo.maKhuyenMai} - {selectedPromo.tenChuongTrinh} (Giảm dự kiến{' '}
                                        {discountAmount.toLocaleString('vi-VN')} đ)
                                    </div>
                                )}

                                {/* Phương thức thanh toán */}
                                <div className="form-group" style={{ marginTop: '16px' }}>
                                    <label htmlFor="paymentMethod">Phương thức thanh toán</label>
                                    <select
                                        id="paymentMethod"
                                        name="paymentMethod"
                                        value={bookingData.paymentMethod}
                                        onChange={handleFieldChange}
                                    >
                                        <option value="CHUYEN_KHOAN">Chuyển khoản ngân hàng (VietQR)</option>
                                        <option value="VNPAY">Thanh toán qua cổng VNPAY</option>
                                    </select>
                                </div>

                                {/* Ghi chú đơn hàng */}
                                <div className="form-group" style={{ marginTop: '16px' }}>
                                    <label htmlFor="ghiChu">Ghi chú cho đơn hàng (không bắt buộc)</label>
                                    <textarea
                                        id="ghiChu"
                                        name="ghiChu"
                                        rows={3}
                                        maxLength={350}
                                        placeholder="Ví dụ: ăn chay, yêu cầu phòng gần nhau, đón tại sân bay, lưu ý sức khỏe..."
                                        value={bookingData.ghiChu}
                                        onChange={handleFieldChange}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: 8,
                                            border: '1px solid #cbd5e1',
                                            fontSize: 14,
                                            fontFamily: 'inherit',
                                            resize: 'vertical'
                                        }}
                                    />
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

                            {activeStep < 3 ? (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handleNextStep}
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
                                {tour.diemDen} · {tour.thoiLuong}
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

                                {discountAmount > 0 && (
                                    <div className="price-row" style={{ color: '#15803d', fontWeight: 600 }}>
                                        <span>Khuyến mãi</span>
                                        <span>-{discountAmount.toLocaleString('vi-VN')} đ</span>
                                    </div>
                                )}
                            </div>

                            <hr />

                            <div className="price-total">
                                <span>Tổng cộng</span>
                                <strong>{finalAmount.toLocaleString('vi-VN')} đ</strong>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
