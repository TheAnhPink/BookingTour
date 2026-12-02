import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { bookingApi } from '../api/booking/bookingApi';
import '../styles/payment.css';

function formatCountdown(totalSeconds) {
    const safe = Math.max(0, Number(totalSeconds) || 0);
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function PaymentQrPage() {
    const { maDonHang: paramOrderId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const vnpTxnRef = searchParams.get('vnp_TxnRef');
    const parsedTxnOrderId = vnpTxnRef ? vnpTxnRef.split('_')[0] : null;
    const maDonHang = paramOrderId || parsedTxnOrderId;
    const method = (searchParams.get('method') || 'VIETQR').toUpperCase();

    const [paymentInfo, setPaymentInfo] = useState(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isExpired, setIsExpired] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(900);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const handleSwitchMethod = (nextMethod) => {
        if (!maDonHang || nextMethod === method) return;
        navigate(`/payment/${maDonHang}?method=${nextMethod}`, { replace: true });
    };

    // 1. Khoi tao thanh toan hoac xu ly callback tu VNPay
    useEffect(() => {
        if (!maDonHang) {
            setError('Không tìm thấy mã đơn hàng để thanh toán.');
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);
        setError(null);

        if (searchParams.get('vnp_ResponseCode')) {
            bookingApi
                .xacThucVnPayReturn(searchParams.toString())
                .then(res => {
                    if (!active) return;
                    if (res.data?.success) {
                        setPaymentInfo({
                            maDonHang,
                            soTien: Number(searchParams.get('vnp_Amount') || 0) / 100,
                            noiDung: searchParams.get('vnp_OrderInfo') || `WWWTRAVEL DH${maDonHang}`
                        });
                        setIsSuccess(true);
                    } else {
                        setError(res.data?.message || 'Giao dịch VNPay chưa hoàn tất hoặc bị hủy.');
                    }
                })
                .catch(() => {
                    if (active) setError('Không thể xác thực kết quả thanh toán từ VNPay.');
                })
                .finally(() => {
                    if (active) setLoading(false);
                });

            return () => {
                active = false;
            };
        }

        const returnUrl =
            method === 'VNPAY' ? `${window.location.origin}/payment-result` : undefined;

        bookingApi
            .khoiTaoThanhToan(maDonHang, method, returnUrl)
            .then(res => {
                if (!active) return;
                const data = res.data;
                setPaymentInfo(data);

                if (data.trangThai === 'DA_THANH_TOAN' || data.trangThai === 'THANH_CONG') {
                    setIsSuccess(true);
                    return;
                }
                if (data.trangThai === 'DA_HUY' || data.trangThaiDonHang === 'DA_HUY') {
                    setIsExpired(true);
                    setSecondsLeft(0);
                    return;
                }
                if (typeof data.conLaiGiay === 'number') {
                    setSecondsLeft(data.conLaiGiay);
                }
            })
            .catch(() => {
                if (active) setError('Không tìm thấy thông tin thanh toán cho đơn hàng này.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [maDonHang, method, searchParams]);

    // 2. Dong ho dem nguoc 15 phut
    useEffect(() => {
        if (!paymentInfo || isSuccess || isExpired) return;

        const tick = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev <= 1) {
                    clearInterval(tick);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(tick);
    }, [paymentInfo, isSuccess, isExpired]);

    // 3. Tu dong kiem tra trang thai thanh toan moi 3 giay (nhan tien that tu SePay webhook)
    useEffect(() => {
        if (!maDonHang || !paymentInfo || isSuccess || isExpired) return;

        const interval = setInterval(async () => {
            try {
                const res = await bookingApi.kiemTraTrangThai(maDonHang);
                const status = res.data?.trangThai;
                const orderStatus = res.data?.trangThaiDonHang;
                if (typeof res.data?.conLaiGiay === 'number') {
                    setSecondsLeft(res.data.conLaiGiay);
                }
                if (status === 'DA_THANH_TOAN' || status === 'THANH_CONG') {
                    setIsSuccess(true);
                    clearInterval(interval);
                } else if (status === 'DA_HUY' || orderStatus === 'DA_HUY') {
                    setIsExpired(true);
                    clearInterval(interval);
                }
            } catch (err) {
                console.error('Lỗi kiểm tra trạng thái thanh toán:', err);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [maDonHang, paymentInfo, isSuccess, isExpired, method]);

    // 4. Gia lap quet ma thanh cong (danh cho demo nhanh)
    const handleSimulateScanSuccess = async () => {
        try {
            await bookingApi.giaLapVietQrThanhCong(maDonHang);
            setIsSuccess(true);
        } catch (err) {
            setError(err?.response?.data?.message || 'Không thể cập nhật trạng thái thanh toán.');
        }
    };

    if (loading) {
        return <div className="payment-container">Đang khởi tạo cổng thanh toán...</div>;
    }

    if (error) {
        return (
            <div className="payment-container">
                <div className="payment-card">
                    <h3>Thông báo thanh toán</h3>
                    <p className="payment-error-text">{error}</p>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {maDonHang && (
                            <>
                                <Link to={`/payment/${maDonHang}?method=VNPAY`} className="btn-home">
                                    Thử thanh toán VNPay lại
                                </Link>
                                <Link
                                    to={`/payment/${maDonHang}?method=VIETQR`}
                                    className="btn-home"
                                    style={{ background: '#16a34a' }}
                                >
                                    Chuyển sang VietQR
                                </Link>
                            </>
                        )}
                        <Link to="/" className="btn-home" style={{ background: '#475569' }}>
                            Quay về trang chủ
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="payment-container">
            <div className="payment-card">
                {isSuccess ? (
                    <div className="payment-success-box">
                        <div className="checkmark-circle">
                            <svg className="checkmark" viewBox="0 0 52 52">
                                <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
                                <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                            </svg>
                        </div>
                        <h2>Thanh toán thành công!</h2>
                        <p className="success-desc">
                            Đã ghi nhận thanh toán cho đơn hàng <strong>#{maDonHang}</strong> tại <strong>WWWTravel</strong>.
                        </p>
                        <div className="receipt-box">
                            <div>
                                <span>Mã đơn hàng:</span>
                                <strong>#{maDonHang}</strong>
                            </div>
                            <div>
                                <span>Số tiền đã thanh toán:</span>
                                <strong>{Number(paymentInfo?.soTien || 0).toLocaleString('vi-VN')} đ</strong>
                            </div>
                            <div>
                                <span>Trạng thái:</span>
                                <span className="badge-paid">Đã xác nhận</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Link to="/account" className="btn-home">Xem lịch sử đơn hàng</Link>
                            <Link to="/" className="btn-home" style={{ background: '#475569' }}>Quay về trang chủ</Link>
                        </div>
                    </div>
                ) : isExpired ? (
                    <div className="payment-success-box">
                        <h2 style={{ color: '#dc2626' }}>Đơn hàng đã hết hạn thanh toán</h2>
                        <p className="success-desc">
                            Đơn hàng <strong>#{maDonHang}</strong> đã tự động hủy do quá thời hạn 15 phút chưa nhận được thanh toán. Số chỗ đã được hoàn trả lại cho lịch khởi hành.
                        </p>
                        <Link to="/find-your-tour" className="btn-home">Đặt tour lại</Link>
                    </div>
                ) : (
                    <div className="payment-qr-box">
                        <div className="payment-method-tabs" role="tablist" aria-label="Phương thức thanh toán">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={method !== 'VNPAY'}
                                className={`payment-method-tab ${method !== 'VNPAY' ? 'active' : ''}`}
                                onClick={() => handleSwitchMethod('VIETQR')}
                            >
                                Chuyển khoản VietQR
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={method === 'VNPAY'}
                                className={`payment-method-tab ${method === 'VNPAY' ? 'active' : ''}`}
                                onClick={() => handleSwitchMethod('VNPAY')}
                            >
                                Cổng VNPay
                            </button>
                        </div>

                        <span className="payment-tag">
                            {method === 'VNPAY' ? 'CỔNG THANH TOÁN VNPAY' : 'THANH TOÁN VIETQR TỰ ĐỘNG'}
                        </span>
                        <h2>{method === 'VNPAY' ? 'Thanh toán qua cổng VNPay' : 'Quét mã QR để thanh toán'}</h2>
                        <p>
                            {method === 'VNPAY'
                                ? 'Nhấn nút bên dưới để chuyển đến cổng thanh toán VNPay (ATM / Thẻ quốc tế / QR VNPay).'
                                : 'Mở ứng dụng ngân hàng để quét mã VietQR — hệ thống tự động xác nhận ngay khi nhận được tiền'}
                        </p>

                        <div
                            style={{
                                margin: '10px auto 14px',
                                padding: '8px 14px',
                                borderRadius: 999,
                                display: 'inline-block',
                                background: secondsLeft <= 180 ? '#fef2f2' : '#fef3c7',
                                color: secondsLeft <= 180 ? '#b91c1c' : '#92400e',
                                fontWeight: 700,
                                fontSize: 14,
                            }}
                        >
                            Thời gian thanh toán còn lại: {formatCountdown(secondsLeft)}
                        </div>

                        {method === 'VNPAY' ? (
                            <>
                                <div className="payment-info-list">
                                    <div>
                                        <span>Mã đơn hàng:</span>
                                        <strong>#{maDonHang}</strong>
                                    </div>
                                    <div>
                                        <span>Số tiền thanh toán:</span>
                                        <strong className="amount">
                                            {Number(paymentInfo?.soTien || 0).toLocaleString('vi-VN')} đ
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Nội dung:</span>
                                        <strong>{paymentInfo?.noiDung || `WWWTRAVEL DH${maDonHang}`}</strong>
                                    </div>
                                </div>

                                {paymentInfo?.paymentUrl ? (
                                    <button
                                        type="button"
                                        className="btn-vnpay-open"
                                        onClick={() => {
                                            window.location.href = paymentInfo.paymentUrl;
                                        }}
                                    >
                                        Mở cổng thanh toán VNPay
                                    </button>
                                ) : (
                                    <p className="payment-error-text">
                                        Không tạo được đường dẫn thanh toán VNPay. Bạn có thể chuyển sang VietQR.
                                    </p>
                                )}
                            </>
                        ) : (
                            <>
                                {paymentInfo?.qrUrl && (
                                    <div className="qr-wrapper">
                                        <img src={paymentInfo.qrUrl} alt="Mã QR thanh toán" className="qr-image" />
                                    </div>
                                )}

                                <div className="payment-info-list">
                                    <div>
                                        <span>Ngân hàng:</span>
                                        <strong>{paymentInfo?.bankId || 'MB'}</strong>
                                    </div>
                                    <div>
                                        <span>Số tài khoản:</span>
                                        <strong>{paymentInfo?.accountNo || '040905300905'}</strong>
                                    </div>
                                    <div>
                                        <span>Chủ tài khoản:</span>
                                        <strong>{paymentInfo?.accountName || 'LE THE ANH'}</strong>
                                    </div>
                                    <div>
                                        <span>Mã đơn hàng:</span>
                                        <strong>#{maDonHang}</strong>
                                    </div>
                                    <div>
                                        <span>Số tiền:</span>
                                        <strong className="amount">
                                            {Number(paymentInfo?.soTien || 0).toLocaleString('vi-VN')} đ
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Nội dung CK (bắt buộc giữ nguyên):</span>
                                        <strong>{paymentInfo?.noiDung}</strong>
                                    </div>
                                </div>

                                <div className="waiting-status">
                                    <span className="spinner-dot"></span>
                                    Đang chờ hệ thống nhận tiền thật từ ngân hàng...
                                </div>

                                <button
                                    type="button"
                                    className="btn-demo-confirm"
                                    onClick={handleSimulateScanSuccess}
                                >
                                    Giả lập thanh toán thành công (Demo)
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
