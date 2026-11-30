import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { bookingApi } from '../api/booking/bookingApi';
import '../styles/payment.css';

export default function PaymentQrPage() {
    const { maDonHang: paramOrderId } = useParams();
    const [searchParams] = useSearchParams();

    const vnpTxnRef = searchParams.get('vnp_TxnRef');
    const maDonHang = paramOrderId || vnpTxnRef;
    const method = (searchParams.get('method') || 'VIETQR').toUpperCase();

    const [paymentInfo, setPaymentInfo] = useState(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 1. Khởi tạo thanh toán hoặc xử lý callback từ VNPay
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

        bookingApi
            .khoiTaoThanhToan(maDonHang, method)
            .then(res => {
                if (!active) return;
                const data = res.data;
                setPaymentInfo(data);

                if (data.trangThai === 'DA_THANH_TOAN') {
                    setIsSuccess(true);
                    return;
                }

                if (data.phuongThuc === 'VNPAY' && data.paymentUrl) {
                    window.location.href = data.paymentUrl;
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

    useEffect(() => {
        if (!maDonHang || !paymentInfo || isSuccess || method === 'VNPAY') return;

        const interval = setInterval(async () => {
            try {
                const res = await bookingApi.kiemTraTrangThai(maDonHang);
                if (res.data?.trangThai === 'THANH_CONG') {
                    setIsSuccess(true);
                    clearInterval(interval);
                }
            } catch (err) {
                console.error('Lỗi kiểm tra trạng thái thanh toán:', err);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [maDonHang, paymentInfo, isSuccess, method]);

    // 3. Giả lập quét mã thành công khi demo
    const handleSimulateScanSuccess = async () => {
        try {
            await bookingApi.giaLapVietQrThanhCong(maDonHang);
            setIsSuccess(true);
        } catch {
            alert('Không thể cập nhật trạng thái thanh toán.');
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
                    <Link to="/" className="btn-home">Quay về trang chủ</Link>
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
                        <Link to="/" className="btn-home">Quay về trang chủ</Link>
                    </div>
                ) : (
                    <div className="payment-qr-box">
                        <span className="payment-tag">THANH TOÁN KHÔNG CẦN ĐĂNG NHẬP</span>
                        <h2>Quét mã QR để thanh toán</h2>
                        <p>Mở ứng dụng ngân hàng hoặc ví điện tử hỗ trợ VietQR để quét mã</p>

                        {paymentInfo?.qrUrl && (
                            <div className="qr-wrapper">
                                <img src={paymentInfo.qrUrl} alt="Mã QR thanh toán" className="qr-image" />
                            </div>
                        )}

                        <div className="payment-info-list">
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
                                <span>Nội dung CK:</span>
                                <strong>{paymentInfo?.noiDung}</strong>
                            </div>
                        </div>

                        <div className="waiting-status">
                            <span className="spinner-dot"></span>
                            Đang chờ hệ thống xác nhận thanh toán...
                        </div>

                        <button
                            type="button"
                            className="btn-demo-confirm"
                            onClick={handleSimulateScanSuccess}
                        >
                            Thành công
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}