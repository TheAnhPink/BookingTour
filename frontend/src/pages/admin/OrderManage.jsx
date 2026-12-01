import { useState } from 'react';
import { Banknote, X } from 'lucide-react';
import {
    useAdminOrders,
    useAdminOrderDetail,
    useCancelAdminOrder,
    useConfirmRefundOrder,
    parseAdminOrderError,
} from '../../hooks/useAdminOrders';
import ConfirmModal from '../../components/common/ConfirmModal';
import './tourManage.css';

const VIETQR_BANKS = [
    { code: 'VCB', name: 'VCB - Vietcombank' },
    { code: 'MB', name: 'MB - MBBank' },
    { code: 'TCB', name: 'TCB - Techcombank' },
    { code: 'BIDV', name: 'BIDV - BIDV' },
    { code: 'ICB', name: 'ICB - VietinBank' },
    { code: 'ACB', name: 'ACB - ACB' },
    { code: 'TPB', name: 'TPB - TPBank' },
    { code: 'VPB', name: 'VPB - VPBank' },
    { code: 'STB', name: 'STB - Sacombank' },
    { code: 'HDB', name: 'HDB - HDBank' },
    { code: 'VIB', name: 'VIB - VIB' },
    { code: 'SHB', name: 'SHB - SHB' },
    { code: 'OCB', name: 'OCB - OCB' },
    { code: 'MSB', name: 'MSB - MSB' },
    { code: 'AGRIBANK', name: 'AGRIBANK - Agribank' },
];

const formatCurrency = (value) => {
    if (value === null || value === undefined || value === '') return '0 đ';
    return `${Number(value).toLocaleString('vi-VN')} đ`;
};

const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const formatDateOnly = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('vi-VN');
};

const renderStatusBadge = (trangThai, tenTrangThai) => {
    if (trangThai === 'DA_XAC_NHAN') {
        return <span className="tm-badge tm-badge--active">{tenTrangThai || 'Đã xác nhận'}</span>;
    }
    if (trangThai === 'DA_HUY') {
        return <span className="tm-badge tm-badge--paused">{tenTrangThai || 'Đã hủy'}</span>;
    }
    return <span className="tm-badge tm-badge--warn">{tenTrangThai || 'Chờ xử lý'}</span>;
};

const formatPassengerType = (loai) => {
    if (loai === 'NGUOI_LON') return 'Người lớn';
    if (loai === 'TRE_EM') return 'Trẻ em';
    if (loai === 'EM_BE') return 'Em bé';
    return loai || '—';
};

export default function OrderManage() {
    const [searchInput, setSearchInput] = useState('');
    const [tuKhoa, setTuKhoa] = useState('');
    const [trangThai, setTrangThai] = useState('');
    const [daHoanTien, setDaHoanTien] = useState('');
    const [page, setPage] = useState(0);

    const [pageNotice, setPageNotice] = useState(null);
    const [detailOrderId, setDetailOrderId] = useState(null);
    const [cancelOrderId, setCancelOrderId] = useState(null);
    const [confirmRefundTarget, setConfirmRefundTarget] = useState(null);

    const { data, isLoading, isError, error: fetchError, refetch } = useAdminOrders({
        tuKhoa,
        trangThai,
        daHoanTien,
        trang: page,
        size: 10,
    });

    const confirmRefundMut = useConfirmRefundOrder();

    const orders = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const hasFilter = Boolean(searchInput.trim() || tuKhoa || trangThai || daHoanTien !== '');

    const showNotice = (type, text) => {
        setPageNotice({ type, text });
        setTimeout(() => setPageNotice(null), 4000);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setTuKhoa(searchInput.trim());
        setPage(0);
    };

    const handleClearFilter = () => {
        setSearchInput('');
        setTuKhoa('');
        setTrangThai('');
        setDaHoanTien('');
        setPage(0);
    };

    const handleExecuteConfirmRefund = async () => {
        if (!confirmRefundTarget) return;
        try {
            await confirmRefundMut.mutateAsync(confirmRefundTarget.maDonHang);
            showNotice('success', `Đã xác nhận hoàn tiền cho đơn hàng #${confirmRefundTarget.maDonHang}.`);
            setConfirmRefundTarget(null);
        } catch (err) {
            const parsed = parseAdminOrderError(err, 'Không thể xác nhận hoàn tiền.');
            showNotice('error', parsed.message);
            setConfirmRefundTarget(null);
        }
    };

    const fetchErrorMsg = isError
        ? parseAdminOrderError(fetchError, 'Không thể tải danh sách đơn đặt tour.').message
        : null;

    return (
        <div className="tm-page">
            <div className="tm-header">
                <h2 className="tm-title">Quản lý Đơn đặt tour</h2>
            </div>

            {(pageNotice || fetchErrorMsg) && (
                <div
                    className={`tm-notice ${
                        fetchErrorMsg || pageNotice?.type === 'error'
                            ? 'tm-notice--error'
                            : 'tm-notice--success'
                    }`}
                >
                    <span>{fetchErrorMsg || pageNotice?.text}</span>
                    {fetchErrorMsg && (
                        <button type="button" onClick={() => refetch()} className="tm-btn-retry">
                            Thử lại
                        </button>
                    )}
                </div>
            )}

            {/* Thanh tìm kiếm và bộ lọc */}
            <form onSubmit={handleSearchSubmit} className="tm-filters">
                <input
                    type="text"
                    placeholder="Tìm mã đơn, tên KH, email, SĐT hoặc tour..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="tm-filter-input"
                    style={{ width: 320 }}
                />

                <select
                    value={trangThai}
                    onChange={(e) => {
                        setTrangThai(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả trạng thái --</option>
                    <option value="CHO_XU_LY">Chờ xử lý</option>
                    <option value="DA_XAC_NHAN">Đã xác nhận</option>
                    <option value="DA_HUY">Đã hủy</option>
                </select>

                <select
                    value={daHoanTien}
                    onChange={(e) => {
                        setDaHoanTien(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Trạng thái hoàn tiền --</option>
                    <option value="false">Chờ hoàn tiền</option>
                    <option value="true">Đã hoàn tiền</option>
                </select>

                <button type="submit" className="tm-btn-primary">
                    Tìm kiếm
                </button>

                {hasFilter && (
                    <button
                        type="button"
                        onClick={handleClearFilter}
                        className="tm-action-btn tm-action-btn--itinerary"
                        style={{ height: 40, padding: '0 14px', fontSize: 13.5 }}
                    >
                        Xóa bộ lọc
                    </button>
                )}
            </form>

            {/* Bảng danh sách đơn đặt tour */}
            <div className="tm-table-card">
                {isLoading ? (
                    <div className="tm-state-cell">Đang tải danh sách đơn đặt tour...</div>
                ) : (
                    <table className="tm-table om-table">
                        <thead>
                            <tr>
                                <th className="om-col-id">Mã đơn</th>
                                <th className="om-col-customer">Khách hàng</th>
                                <th className="om-col-tour">Tour & Khởi hành</th>
                                <th className="om-col-guests">Khách</th>
                                <th className="om-col-total">Thành tiền</th>
                                <th className="om-col-status">Trạng thái</th>
                                <th className="om-col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="tm-state-cell">
                                        {hasFilter
                                            ? 'Không tìm thấy đơn đặt tour phù hợp với điều kiện lọc.'
                                            : 'Hiện chưa có đơn đặt tour nào trong hệ thống.'}
                                    </td>
                                </tr>
                            ) : (
                                orders.map((o) => (
                                    <tr key={o.maDonHang}>
                                        <td className="om-col-id">
                                            <div className="tm-col-id">#{o.maDonHang}</div>
                                            <div className="tm-tour-dest" style={{ marginTop: 2 }}>
                                                {formatDateOnly(o.ngayDat)}
                                            </div>
                                        </td>
                                        <td className="om-col-customer">
                                            <div className="tm-tour-name">{o.tenKhachHang || '—'}</div>
                                            <div className="tm-tour-dest om-ellipsis" title={o.emailKhachHang || ''}>
                                                {o.emailKhachHang || '—'}
                                            </div>
                                            {o.soDienThoaiKhachHang && (
                                                <div className="tm-tour-dest">{o.soDienThoaiKhachHang}</div>
                                            )}
                                        </td>
                                        <td className="om-col-tour">
                                            <div className="tm-tour-name">{o.tenTour || '—'}</div>
                                            <div className="tm-tour-dest">
                                                KH: {formatDateTime(o.ngayKhoiHanh)}
                                            </div>
                                        </td>
                                        <td className="om-col-guests">{o.tongSoKhach}</td>
                                        <td className="om-col-total">
                                            <div className="tm-price-row--adult" style={{ whiteSpace: 'nowrap' }}>
                                                {formatCurrency(o.thanhTien)}
                                            </div>
                                            {o.trangThai === 'DA_HUY' && Number(o.soTienHoan || 0) > 0 && (
                                                <div className="tm-tour-dest" style={{ color: '#059669', fontWeight: 600, marginTop: 2 }}>
                                                    Hoàn: {formatCurrency(o.soTienHoan)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="om-col-status">
                                            <div className="om-status-stack">
                                                {renderStatusBadge(o.trangThai, o.tenTrangThai)}
                                                {o.trangThai === 'DA_HUY' && Number(o.soTienHoan || 0) > 0 && (
                                                    o.daHoanTien ? (
                                                        <span className="tm-badge tm-badge--active">Đã hoàn tiền</span>
                                                    ) : (
                                                        <span className="tm-badge tm-badge--warn">Chờ hoàn tiền</span>
                                                    )
                                                )}
                                            </div>
                                        </td>
                                        <td className="om-col-actions">
                                            <div className="om-actions-row">
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--itinerary"
                                                    onClick={() => setDetailOrderId(o.maDonHang)}
                                                >
                                                    Chi tiết
                                                </button>
                                                {o.coTheHuy && (
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--delete"
                                                        onClick={() => setCancelOrderId(o.maDonHang)}
                                                    >
                                                        Hủy đơn
                                                    </button>
                                                )}
                                                {o.canHoanTien && (
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--departure"
                                                        onClick={() => setConfirmRefundTarget(o)}
                                                    >
                                                        Hoàn tiền
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {totalPages > 1 && (
                <div className="tm-pagination">
                    {Array.from({ length: totalPages }, (_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setPage(idx)}
                            className={`tm-page-btn ${page === idx ? 'tm-page-btn--active' : ''}`}
                        >
                            {idx + 1}
                        </button>
                    ))}
                </div>
            )}

            {detailOrderId && (
                <OrderDetailModal
                    maDonHang={detailOrderId}
                    onClose={() => setDetailOrderId(null)}
                    onRequestCancel={(id) => {
                        setDetailOrderId(null);
                        setCancelOrderId(id);
                    }}
                    onRequestConfirmRefund={(order) => setConfirmRefundTarget(order)}
                />
            )}

            {cancelOrderId && (
                <CancelOrderModal
                    maDonHang={cancelOrderId}
                    onClose={() => setCancelOrderId(null)}
                    onSuccess={(msg) => {
                        showNotice('success', msg);
                        setCancelOrderId(null);
                    }}
                />
            )}

            {confirmRefundTarget && (
                <RefundOrderModal
                    maDonHang={confirmRefundTarget.maDonHang}
                    loading={confirmRefundMut.isPending}
                    onConfirm={handleExecuteConfirmRefund}
                    onClose={() => setConfirmRefundTarget(null)}
                />
            )}
        </div>
    );
}

// Modal xem chi tiết đơn đặt tour và hoàn tiền VietQR
function OrderDetailModal({ maDonHang, onClose, onRequestCancel, onRequestConfirmRefund }) {
    const { data: order, isLoading, isError, error } = useAdminOrderDetail(maDonHang, Boolean(maDonHang));

    return (
        <div className="om-backdrop" onClick={onClose}>
            <div className="om-modal om-modal--wide" onClick={(e) => e.stopPropagation()}>
                <div className="om-modal-header">
                    <div>
                        <h3 className="om-modal-title">Chi tiết đơn hàng #{maDonHang}</h3>
                        {order && (
                            <div className="tm-tour-dest" style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>Đặt lúc {formatDateTime(order.ngayDat)}</span>
                                {renderStatusBadge(order.trangThai, order.tenTrangThai)}
                            </div>
                        )}
                    </div>
                    <button type="button" className="om-close-btn" onClick={onClose} aria-label="Đóng">
                        <X size={16} />
                    </button>
                </div>

                <div className="om-modal-body">
                    {isLoading ? (
                        <div className="tm-state-cell">Đang tải chi tiết đơn hàng...</div>
                    ) : isError ? (
                        <div className="tm-notice tm-notice--error">
                            {parseAdminOrderError(error, 'Không thể tải chi tiết đơn hàng.').message}
                        </div>
                    ) : order ? (
                        <div className="om-detail-stack">
                            <div className="om-detail-grid">
                                <div className="om-section">
                                    <h4 className="om-section-title">Thông tin khách hàng</h4>
                                    <div className="om-kv"><span>Họ tên:</span><strong>{order.tenKhachHang || '—'}</strong></div>
                                    <div className="om-kv"><span>Email:</span><span>{order.emailKhachHang || '—'}</span></div>
                                    <div className="om-kv"><span>Số điện thoại:</span><span>{order.soDienThoaiKhachHang || '—'}</span></div>
                                    {order.ghiChu && (
                                        <div className="om-kv"><span>Ghi chú đơn:</span><span>{order.ghiChu}</span></div>
                                    )}
                                </div>

                                <div className="om-section">
                                    <h4 className="om-section-title">Thanh toán & Giá trị đơn</h4>
                                    <div className="om-kv"><span>Tổng tiền gốc:</span><span>{formatCurrency(order.tongTien)}</span></div>
                                    <div className="om-kv">
                                        <span>Giảm giá {order.maCodeKhuyenMai ? `(${order.maCodeKhuyenMai})` : ''}:</span>
                                        <span>- {formatCurrency(order.tienGiam)}</span>
                                    </div>
                                    <div className="om-kv om-kv--total">
                                        <span>Thành tiền:</span>
                                        <strong>{formatCurrency(order.thanhTien)}</strong>
                                    </div>
                                </div>
                            </div>

                            {order.trangThai === 'DA_HUY' && (
                                <div className="om-refund-box">
                                    <div className="om-refund-info">
                                        <h4 className="om-section-title" style={{ color: '#991b1b' }}>
                                            Thông tin hủy đơn & Hoàn tiền
                                        </h4>
                                        <div className="om-kv"><span>Ngày hủy:</span><span>{formatDateTime(order.ngayHuy)}</span></div>
                                        <div className="om-kv"><span>Lý do hủy:</span><span>{order.lyDoHuy || 'Không có lý do'}</span></div>
                                        <div className="om-kv"><span>Tiền phạt hủy:</span><strong>{formatCurrency(order.tienPhatHuy)}</strong></div>
                                        <div className="om-kv">
                                            <span>Số tiền hoàn lại:</span>
                                            <strong style={{ color: '#059669', fontSize: 15 }}>
                                                {formatCurrency(order.soTienHoan)}
                                            </strong>
                                        </div>
                                        <div className="om-kv">
                                            <span>Trạng thái hoàn tiền:</span>
                                            {Number(order.soTienHoan || 0) <= 0 ? (
                                                <span>Không phát sinh hoàn tiền</span>
                                            ) : order.daHoanTien ? (
                                                <span className="tm-badge tm-badge--active">Đã hoàn tiền</span>
                                            ) : (
                                                <span className="tm-badge tm-badge--warn">Chờ Admin hoàn tiền</span>
                                            )}
                                        </div>
                                        {Number(order.soTienHoan || 0) > 0 && (
                                            <>
                                                <div className="om-kv"><span>Ngân hàng:</span><strong>{order.nganHangHoanTien || '—'}</strong></div>
                                                <div className="om-kv"><span>Số tài khoản:</span><strong>{order.soTaiKhoanHoanTien || '—'}</strong></div>
                                                <div className="om-kv"><span>Chủ tài khoản:</span><strong>{order.tenChuTaiKhoan || '—'}</strong></div>
                                            </>
                                        )}

                                        {order.canHoanTien && (
                                            <div style={{ marginTop: 12 }}>
                                                <button
                                                    type="button"
                                                    className="tm-btn-primary"
                                                    onClick={() => {
                                                        onClose();
                                                        onRequestConfirmRefund(order);
                                                    }}
                                                >
                                                    Đi đến hoàn tiền
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {(order.chiTietDonHangs || []).map((ct, idx) => (
                                <div key={ct.maChiTiet || idx} className="om-section">
                                    <h4 className="om-section-title">
                                        Chuyến đi #{idx + 1}: {ct.tenTour || '—'}
                                    </h4>
                                    <div className="om-trip-meta">
                                        <span>Khởi hành: <strong>{formatDateTime(ct.ngayKhoiHanh)}</strong></span>
                                        <span>Kết thúc: <strong>{formatDateTime(ct.ngayKetThuc)}</strong></span>
                                        <span>Khách sạn: <strong>{ct.tenKhachSan || '—'}</strong></span>
                                    </div>
                                    <div className="om-trip-meta" style={{ marginTop: 6 }}>
                                        <span>Người lớn: <strong>{ct.soLuongNguoiLon}</strong> × {formatCurrency(ct.donGiaNguoiLon)}</span>
                                        <span>Trẻ em: <strong>{ct.soLuongTreEm}</strong> × {formatCurrency(ct.donGiaTreEm)}</span>
                                        <span>Em bé: <strong>{ct.soLuongEmBe}</strong> × {formatCurrency(ct.donGiaEmBe)}</span>
                                        <span>Tạm tính: <strong>{formatCurrency(ct.thanhTienChiTiet)}</strong></span>
                                    </div>

                                    {ct.hanhKhachs && ct.hanhKhachs.length > 0 && (
                                        <div className="tm-table-card" style={{ marginTop: 10, boxShadow: 'none' }}>
                                            <table className="tm-table tm-table--compact">
                                                <thead>
                                                    <tr>
                                                        <th>Họ tên hành khách</th>
                                                        <th>Loại</th>
                                                        <th>Ngày sinh</th>
                                                        <th>Giới tính</th>
                                                        <th>CCCD / Hộ chiếu</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {ct.hanhKhachs.map((hk) => (
                                                        <tr key={hk.maHanhKhach}>
                                                            <td><strong>{hk.hoTen}</strong></td>
                                                            <td>{formatPassengerType(hk.loaiHanhKhach)}</td>
                                                            <td>{formatDateOnly(hk.ngaySinh)}</td>
                                                            <td>{hk.gioiTinh || '—'}</td>
                                                            <td>{hk.cccdHoChieu || '—'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div className="om-section">
                                <h4 className="om-section-title">Giao dịch thanh toán</h4>
                                {!order.thanhToans || order.thanhToans.length === 0 ? (
                                    <div className="tm-tour-dest">Chưa có giao dịch thanh toán nào.</div>
                                ) : (
                                    <div className="tm-table-card" style={{ boxShadow: 'none' }}>
                                        <table className="tm-table tm-table--compact">
                                            <thead>
                                                <tr>
                                                    <th>Mã giao dịch</th>
                                                    <th>Phương thức</th>
                                                    <th>Số tiền</th>
                                                    <th>Trạng thái</th>
                                                    <th>Thời gian</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {order.thanhToans.map((tt) => (
                                                    <tr key={tt.maThanhToan}>
                                                        <td><code>{tt.maGiaoDich}</code></td>
                                                        <td>{tt.phuongThuc}</td>
                                                        <td style={{ fontWeight: 600 }}>{formatCurrency(tt.soTien)}</td>
                                                        <td>{tt.trangThai}</td>
                                                        <td>{formatDateTime(tt.thoiGian)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="om-modal-footer">
                    {order?.coTheHuy && (
                        <button
                            type="button"
                            className="tm-action-btn tm-action-btn--delete"
                            style={{ height: 40, padding: '0 16px', fontSize: 14 }}
                            onClick={() => onRequestCancel(order.maDonHang)}
                        >
                            Hủy đơn đặt tour
                        </button>
                    )}
                    <button type="button" className="tm-btn-primary" onClick={onClose}>
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}

// Modal hủy đơn đặt tour
function CancelOrderModal({ maDonHang, onClose, onSuccess }) {
    const { data: order, isLoading, isError, error } = useAdminOrderDetail(maDonHang, Boolean(maDonHang));
    const cancelMut = useCancelAdminOrder();

    const [mienPhiPhat, setMienPhiPhat] = useState(false);
    const [lyDoHuy, setLyDoHuy] = useState('');
    const [nganHangHoanTien, setNganHangHoanTien] = useState('');
    const [soTaiKhoanHoanTien, setSoTaiKhoanHoanTien] = useState('');
    const [tenChuTaiKhoan, setTenChuTaiKhoan] = useState('');

    const [fieldErrors, setFieldErrors] = useState({});
    const [globalError, setGlobalError] = useState('');

    const thanhTien = Number(order?.thanhTien || 0);
    const phiPhatThucTe = mienPhiPhat ? 0 : Number(order?.duKienPhiPhat || 0);
    const tienHoanThucTe = Math.max(0, thanhTien - phiPhatThucTe);

    const clearErr = (name) => {
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGlobalError('');
        setFieldErrors({});

        try {
            await cancelMut.mutateAsync({
                maDonHang,
                payload: {
                    lyDoHuy: lyDoHuy.trim(),
                    mienPhiPhat,
                    nganHangHoanTien: tienHoanThucTe > 0 ? nganHangHoanTien.trim() : '',
                    soTaiKhoanHoanTien: tienHoanThucTe > 0 ? soTaiKhoanHoanTien.trim() : '',
                    tenChuTaiKhoan: tienHoanThucTe > 0 ? tenChuTaiKhoan.trim() : '',
                },
            });
            onSuccess(`Đã hủy đơn hàng #${maDonHang} và hoàn trả chỗ trống cho lịch khởi hành.`);
        } catch (err) {
            const parsed = parseAdminOrderError(err, 'Không thể hủy đơn hàng.');
            setFieldErrors(parsed.fieldErrors);
            setGlobalError(parsed.message);
        }
    };

    return (
        <div className="om-backdrop" onClick={onClose}>
            <div className="om-modal" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
                <div className="om-modal-header">
                    <h3 className="om-modal-title">Hủy đơn đặt tour #{maDonHang}</h3>
                    <button type="button" className="om-close-btn" onClick={onClose} aria-label="Đóng">
                        <X size={16} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="om-modal-body">
                        {isLoading ? (
                            <div className="tm-state-cell">Đang tính toán chính sách hủy...</div>
                        ) : isError ? (
                            <div className="tm-notice tm-notice--error">
                                {parseAdminOrderError(error, 'Không thể tải thông tin đơn hàng.').message}
                            </div>
                        ) : order ? (
                            <>
                                {globalError && (
                                    <div className="tm-notice tm-notice--error">{globalError}</div>
                                )}

                                {!order.coTheHuy ? (
                                    <div className="tm-notice tm-notice--error">
                                        {order.lyDoKhongTheHuy || 'Không thể hủy đơn đặt tour này.'}
                                    </div>
                                ) : (
                                    <>
                                        <div className="om-calc-card">
                                            <div className="om-kv">
                                                <span>Khách hàng:</span>
                                                <strong>{order.tenKhachHang} ({order.soDienThoaiKhachHang || order.emailKhachHang})</strong>
                                            </div>
                                            <div className="om-kv">
                                                <span>Thời gian đến ngày khởi hành:</span>
                                                <strong>
                                                    {order.soNgayTruocKhoiHanh !== null && order.soNgayTruocKhoiHanh !== undefined
                                                        ? `Còn ${order.soNgayTruocKhoiHanh} ngày`
                                                        : '—'}
                                                </strong>
                                            </div>
                                            <div className="om-kv">
                                                <span>Thành tiền đơn hàng:</span>
                                                <strong>{formatCurrency(thanhTien)}</strong>
                                            </div>
                                            <div className="om-kv">
                                                <span>
                                                    Phí phạt hủy {mienPhiPhat ? '(Miễn phí - sự cố công ty)' : `(${order.phanTramPhatDuKien ?? 0}%)`}:
                                                </span>
                                                <strong style={{ color: '#dc2626' }}>{formatCurrency(phiPhatThucTe)}</strong>
                                            </div>
                                            <div className="om-kv om-kv--total">
                                                <span>Số tiền hoàn lại cho khách:</span>
                                                <strong style={{ color: '#059669' }}>{formatCurrency(tienHoanThucTe)}</strong>
                                            </div>
                                        </div>

                                        <label className="om-checkbox-row">
                                            <input
                                                type="checkbox"
                                                checked={mienPhiPhat}
                                                onChange={(e) => setMienPhiPhat(e.target.checked)}
                                            />
                                            <span>Hủy do sự cố từ phía công ty (miễn phí phạt 0%, hoàn 100%)</span>
                                        </label>

                                        {tienHoanThucTe > 0 && (
                                            <div className="om-form-grid">
                                                <div className="om-field">
                                                    <label className="om-label">Ngân hàng nhận hoàn tiền *</label>
                                                    <select
                                                        className={`om-input ${fieldErrors.nganHangHoanTien ? 'om-input--error' : ''}`}
                                                        value={nganHangHoanTien}
                                                        onChange={(e) => {
                                                            setNganHangHoanTien(e.target.value);
                                                            clearErr('nganHangHoanTien');
                                                        }}
                                                    >
                                                        <option value="">-- Chọn ngân hàng --</option>
                                                        {VIETQR_BANKS.map((b) => (
                                                            <option key={b.code} value={b.code}>{b.name}</option>
                                                        ))}
                                                    </select>
                                                    {fieldErrors.nganHangHoanTien && (
                                                        <span className="om-field-error">{fieldErrors.nganHangHoanTien}</span>
                                                    )}
                                                </div>

                                                <div className="om-field">
                                                    <label className="om-label">Số tài khoản nhận hoàn tiền *</label>
                                                    <input
                                                        type="text"
                                                        className={`om-input ${fieldErrors.soTaiKhoanHoanTien ? 'om-input--error' : ''}`}
                                                        placeholder="VD: 1029384756"
                                                        value={soTaiKhoanHoanTien}
                                                        onChange={(e) => {
                                                            setSoTaiKhoanHoanTien(e.target.value);
                                                            clearErr('soTaiKhoanHoanTien');
                                                        }}
                                                    />
                                                    {fieldErrors.soTaiKhoanHoanTien && (
                                                        <span className="om-field-error">{fieldErrors.soTaiKhoanHoanTien}</span>
                                                    )}
                                                </div>

                                                <div className="om-field om-field--full">
                                                    <label className="om-label">Tên chủ tài khoản *</label>
                                                    <input
                                                        type="text"
                                                        className={`om-input ${fieldErrors.tenChuTaiKhoan ? 'om-input--error' : ''}`}
                                                        placeholder="VD: NGUYEN VAN A"
                                                        value={tenChuTaiKhoan}
                                                        onChange={(e) => {
                                                            setTenChuTaiKhoan(e.target.value);
                                                            clearErr('tenChuTaiKhoan');
                                                        }}
                                                    />
                                                    {fieldErrors.tenChuTaiKhoan && (
                                                        <span className="om-field-error">{fieldErrors.tenChuTaiKhoan}</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="om-field" style={{ marginTop: 12 }}>
                                            <label className="om-label">Lý do hủy đơn</label>
                                            <textarea
                                                rows={3}
                                                className={`om-textarea ${fieldErrors.lyDoHuy ? 'om-input--error' : ''}`}
                                                placeholder="Nhập lý do hủy đơn (tối đa 1000 ký tự)..."
                                                value={lyDoHuy}
                                                onChange={(e) => {
                                                    setLyDoHuy(e.target.value);
                                                    clearErr('lyDoHuy');
                                                }}
                                            />
                                            {fieldErrors.lyDoHuy && (
                                                <span className="om-field-error">{fieldErrors.lyDoHuy}</span>
                                            )}
                                        </div>
                                    </>
                                )}
                            </>
                        ) : null}
                    </div>

                    <div className="om-modal-footer">
                        <button
                            type="button"
                            className="tm-action-btn tm-action-btn--itinerary"
                            style={{ height: 40, padding: '0 16px', fontSize: 14 }}
                            onClick={onClose}
                            disabled={cancelMut.isPending}
                        >
                            Đóng
                        </button>
                        {order?.coTheHuy && (
                            <button
                                type="submit"
                                className="cm-btn cm-btn--danger"
                                disabled={cancelMut.isPending}
                            >
                                {cancelMut.isPending ? 'Đang xử lý hủy...' : 'Xác nhận hủy đơn'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}

// Modal Hoàn tiền riêng (hiện thông tin tài khoản khách + mã VietQR để chuyển khoản)
function RefundOrderModal({ maDonHang, loading, onConfirm, onClose }) {
    const { data: order, isLoading, isError, error } = useAdminOrderDetail(maDonHang, Boolean(maDonHang));

    return (
        <div className="om-backdrop" onClick={onClose}>
            <div className="om-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
                <div className="om-modal-header">
                    <div>
                        <h3 className="om-modal-title">Hoàn tiền đơn hàng #{maDonHang}</h3>
                        <div className="tm-tour-dest" style={{ marginTop: 4 }}>
                            Kiểm tra thông tin tài khoản khách hàng, chuyển khoản và xác nhận hoàn tiền.
                        </div>
                    </div>
                    <button type="button" className="om-close-btn" onClick={onClose} aria-label="Đóng">
                        <X size={16} />
                    </button>
                </div>

                <div className="om-modal-body">
                    {isLoading ? (
                        <div className="tm-state-cell">Đang tải thông tin hoàn tiền...</div>
                    ) : isError ? (
                        <div className="tm-notice tm-notice--error">
                            {parseAdminOrderError(error, 'Không thể tải thông tin hoàn tiền.').message}
                        </div>
                    ) : order ? (
                        <div className="om-refund-box" style={{ margin: 0 }}>
                            <div className="om-refund-info">
                                <h4 className="om-section-title">Thông tin chuyển khoản</h4>
                                <div className="om-kv"><span>Khách hàng:</span><strong>{order.tenKhachHang || '—'}</strong></div>
                                <div className="om-kv"><span>Ngân hàng:</span><strong>{order.nganHangHoanTien || '—'}</strong></div>
                                <div className="om-kv"><span>Số tài khoản:</span><strong>{order.soTaiKhoanHoanTien || '—'}</strong></div>
                                <div className="om-kv"><span>Chủ tài khoản:</span><strong>{order.tenChuTaiKhoan || '—'}</strong></div>
                                <div className="om-kv">
                                    <span>Số tiền hoàn:</span>
                                    <strong style={{ color: '#059669', fontSize: 16 }}>
                                        {formatCurrency(order.soTienHoan)}
                                    </strong>
                                </div>
                                <div className="om-kv">
                                    <span>Nội dung CK:</span>
                                    <strong>Hoan tien don {order.maDonHang}</strong>
                                </div>
                            </div>

                            <div className="om-qr-box">
                                {order.qrHoanTienUrl ? (
                                    <>
                                        <div className="om-qr-label">Quét mã VietQR để hoàn tiền</div>
                                        <img
                                            src={order.qrHoanTienUrl}
                                            alt={`VietQR hoàn tiền đơn ${order.maDonHang}`}
                                            className="om-qr-img"
                                        />
                                    </>
                                ) : (
                                    <div className="tm-tour-dest" style={{ textAlign: 'center', padding: 12 }}>
                                        Ngân hàng chưa hỗ trợ QR tự động, vui lòng chuyển khoản thủ công theo thông tin bên cạnh.
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="om-modal-footer">
                    <button
                        type="button"
                        className="tm-btn-secondary"
                        style={{ height: 40, padding: '0 16px', fontSize: 14 }}
                        onClick={onClose}
                        disabled={loading}
                    >
                        Đóng
                    </button>
                    <button
                        type="button"
                        className="tm-btn-primary"
                        style={{ height: 40, padding: '0 18px', fontSize: 14, background: '#059669' }}
                        onClick={onConfirm}
                        disabled={loading || isLoading}
                    >
                        {loading ? 'Đang xác nhận...' : 'Xác nhận đã hoàn tiền'}
                    </button>
                </div>
            </div>
        </div>
    );
}
