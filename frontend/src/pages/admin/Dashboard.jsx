import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Wallet,
    ClipboardList,
    Map,
    Users,
    RefreshCw,
    AlertCircle,
    ArrowRight,
} from 'lucide-react';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import './tourManage.css';
import './dashboard.css';

const formatCurrency = (value) => {
    if (value === null || value === undefined || value === '') return '0 đ';
    return `${Number(value).toLocaleString('vi-VN')} đ`;
};

const formatCompactVnd = (value) => {
    const n = Number(value || 0);
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} tỷ`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} tr`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
    return `${n} đ`;
};

const formatDateOnly = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('vi-VN');
};

const renderOrderBadge = (trangThai, tenTrangThai) => {
    if (trangThai === 'DA_XAC_NHAN') {
        return <span className="tm-badge tm-badge--active">{tenTrangThai || 'Đã xác nhận'}</span>;
    }
    if (trangThai === 'DA_HUY') {
        return <span className="tm-badge tm-badge--paused">{tenTrangThai || 'Đã hủy'}</span>;
    }
    return <span className="tm-badge tm-badge--warn">{tenTrangThai || 'Chờ xử lý'}</span>;
};

export default function Dashboard() {
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);

    const { data, isLoading, isError, error, isFetching, refetch } = useAdminDashboard(selectedYear);

    const years = data?.cacNamCoDuLieu?.length ? data.cacNamCoDuLieu : [currentYear];
    const monthly = data?.doanhThuTheoThang || [];
    const maxMonthlyRevenue = Math.max(
        1,
        ...monthly.map((m) => Number(m.doanhThu || 0))
    );

    const totalOrders = Number(data?.tongDonHang || 0);
    const pctConfirmed = totalOrders > 0 ? Math.round((Number(data?.soDonDaXacNhan || 0) / totalOrders) * 100) : 0;
    const pctPending = totalOrders > 0 ? Math.round((Number(data?.soDonChoXuLy || 0) / totalOrders) * 100) : 0;
    const pctCancelled = totalOrders > 0 ? Math.round((Number(data?.soDonDaHuy || 0) / totalOrders) * 100) : 0;

    return (
        <div className="db-page">
            <div className="db-header">
                <div>
                    <h2 className="db-title">Tổng quan hệ thống</h2>
                    <p className="db-subtitle">
                        Theo dõi doanh thu, tình hình đặt tour và hoạt động khách hàng
                    </p>
                </div>

                <div className="db-controls">
                    <select
                        className="db-select"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        aria-label="Chọn năm thống kê"
                    >
                        {years.map((y) => (
                            <option key={y} value={y}>
                                Năm {y}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="db-refresh-btn"
                        onClick={() => refetch()}
                        disabled={isFetching}
                    >
                        <RefreshCw size={15} />
                        <span>{isFetching ? 'Đang tải...' : 'Làm mới'}</span>
                    </button>
                </div>
            </div>

            {isError && (
                <div className="tm-notice tm-notice--error">
                    <span>
                        {error?.response?.data?.message || 'Không thể tải dữ liệu thống kê Dashboard.'}
                    </span>
                    <button type="button" className="tm-btn-retry" onClick={() => refetch()}>
                        Thử lại
                    </button>
                </div>
            )}

            {isLoading ? (
                <div className="db-card">
                    <div className="db-empty">Đang tổng hợp dữ liệu thống kê...</div>
                </div>
            ) : data ? (
                <>
                    {/* Cảnh báo đơn chờ xử lý / chờ hoàn tiền */}
                    {(data.soDonChoHoanTien > 0 || data.soDonChoXuLy > 0) && (
                        <div className="db-alert-bar">
                            <div className="db-alert-left">
                                <AlertCircle size={18} />
                                <span>
                                    Hiện có{' '}
                                    {data.soDonChoHoanTien > 0 && (
                                        <>
                                            <strong>{data.soDonChoHoanTien} đơn chờ hoàn tiền</strong> (
                                            {formatCurrency(data.tongTienChoHoan)})
                                        </>
                                    )}
                                    {data.soDonChoHoanTien > 0 && data.soDonChoXuLy > 0 && ' và '}
                                    {data.soDonChoXuLy > 0 && (
                                        <strong>{data.soDonChoXuLy} đơn đang chờ xử lý</strong>
                                    )}
                                    .
                                </span>
                            </div>
                            <Link to="/admin/orders" className="db-alert-link">
                                <span>Xử lý ngay</span>
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    )}

                    {/* 4 thẻ KPI chính */}
                    <div className="db-kpi-grid">
                        <div className="db-kpi-card">
                            <div className="db-kpi-top">
                                <span className="db-kpi-label">Tổng doanh thu</span>
                                <span className="db-kpi-icon db-kpi-icon--green">
                                    <Wallet size={19} />
                                </span>
                            </div>
                            <div className="db-kpi-value">{formatCurrency(data.tongDoanhThu)}</div>
                            <div className="db-kpi-meta">
                                Tháng này: <strong>{formatCurrency(data.doanhThuThangNay)}</strong>
                            </div>
                        </div>

                        <div className="db-kpi-card">
                            <div className="db-kpi-top">
                                <span className="db-kpi-label">Tổng đơn đặt tour</span>
                                <span className="db-kpi-icon db-kpi-icon--blue">
                                    <ClipboardList size={19} />
                                </span>
                            </div>
                            <div className="db-kpi-value">{data.tongDonHang}</div>
                            <div className="db-kpi-meta">
                                {data.soDonDaXacNhan} đã xác nhận · {data.soDonChoXuLy} chờ xử lý
                            </div>
                        </div>

                        <div className="db-kpi-card">
                            <div className="db-kpi-top">
                                <span className="db-kpi-label">Tour đang mở bán</span>
                                <span className="db-kpi-icon db-kpi-icon--amber">
                                    <Map size={19} />
                                </span>
                            </div>
                            <div className="db-kpi-value">
                                {data.soTourHoatDong} / {data.tongSoTour}
                            </div>
                            <div className="db-kpi-meta">
                                {data.soLichKhoiHanhSapToi} lịch khởi hành sắp tới
                            </div>
                        </div>

                        <div className="db-kpi-card">
                            <div className="db-kpi-top">
                                <span className="db-kpi-label">Khách hàng</span>
                                <span className="db-kpi-icon db-kpi-icon--purple">
                                    <Users size={19} />
                                </span>
                            </div>
                            <div className="db-kpi-value">{data.tongKhachHang}</div>
                            <div className="db-kpi-meta">
                                +{data.khachHangMoiThangNay} khách mới trong tháng này
                            </div>
                        </div>
                    </div>

                    {/* Biểu đồ doanh thu 12 tháng + Phân bổ đơn hàng */}
                    <div className="db-charts-grid">
                        <div className="db-card">
                            <div className="db-card-header">
                                <div>
                                    <h3 className="db-card-title">Doanh thu theo tháng (Năm {data.namThongKe})</h3>
                                    <div className="db-card-sub">Tính trên các đơn hàng đã xác nhận</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div className="db-card-sub">Tổng năm {data.namThongKe}</div>
                                    <strong style={{ fontSize: 15, color: '#0f172a' }}>
                                        {formatCurrency(data.doanhThuNam)}
                                    </strong>
                                </div>
                            </div>

                            <div className="db-bar-chart">
                                {monthly.map((m) => {
                                    const rev = Number(m.doanhThu || 0);
                                    const heightPct = rev > 0 ? Math.max(6, Math.round((rev / maxMonthlyRevenue) * 100)) : 2;
                                    return (
                                        <div key={m.thang} className="db-bar-col">
                                            <div className="db-bar-tooltip">
                                                <div>Tháng {m.thang}: {formatCompactVnd(rev)}</div>
                                                <div>{m.soDonHang} đơn xác nhận</div>
                                            </div>
                                            <div className="db-bar-track">
                                                <div
                                                    className={`db-bar-fill ${rev === 0 ? 'db-bar-fill--zero' : ''}`}
                                                    style={{ height: `${heightPct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="db-bar-labels">
                                {monthly.map((m) => (
                                    <div key={m.thang} className="db-bar-label">
                                        T{m.thang}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="db-card">
                            <div className="db-card-header">
                                <h3 className="db-card-title">Tình trạng đơn hàng</h3>
                                <span className="db-card-sub">{totalOrders} đơn</span>
                            </div>

                            <div className="db-status-list">
                                <div className="db-status-row">
                                    <div className="db-status-head">
                                        <span>Đã xác nhận</span>
                                        <strong>{data.soDonDaXacNhan} ({pctConfirmed}%)</strong>
                                    </div>
                                    <div className="db-progress-bg">
                                        <div className="db-progress-fill db-progress-fill--green" style={{ width: `${pctConfirmed}%` }} />
                                    </div>
                                </div>

                                <div className="db-status-row">
                                    <div className="db-status-head">
                                        <span>Chờ xử lý</span>
                                        <strong>{data.soDonChoXuLy} ({pctPending}%)</strong>
                                    </div>
                                    <div className="db-progress-bg">
                                        <div className="db-progress-fill db-progress-fill--amber" style={{ width: `${pctPending}%` }} />
                                    </div>
                                </div>

                                <div className="db-status-row">
                                    <div className="db-status-head">
                                        <span>Đã hủy</span>
                                        <strong>{data.soDonDaHuy} ({pctCancelled}%)</strong>
                                    </div>
                                    <div className="db-progress-bg">
                                        <div className="db-progress-fill db-progress-fill--red" style={{ width: `${pctCancelled}%` }} />
                                    </div>
                                </div>
                            </div>

                            <div className="db-mini-stats">
                                <div className="db-mini-box">
                                    <div className="db-mini-label">Chờ hoàn tiền</div>
                                    <div className="db-mini-val" style={{ color: data.soDonChoHoanTien > 0 ? '#d97706' : '#0f172a' }}>
                                        {data.soDonChoHoanTien} đơn
                                    </div>
                                </div>
                                <div className="db-mini-box">
                                    <div className="db-mini-label">Khuyến mãi đang chạy</div>
                                    <div className="db-mini-val">{data.soKhuyenMaiDangChay} CT</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top tour bán chạy & Đơn đặt gần đây */}
                    <div className="db-tables-grid">
                        <div className="db-card">
                            <div className="db-card-header">
                                <h3 className="db-card-title">Top 5 Tour doanh thu cao</h3>
                                <Link to="/admin/tours" className="db-card-link">
                                    <span>Quản lý Tour</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </div>

                            {!data.topTours || data.topTours.length === 0 ? (
                                <div className="db-empty">Chưa có dữ liệu đơn xác nhận cho tour nào.</div>
                            ) : (
                                <div className="db-table-wrap">
                                    <table className="db-table">
                                        <thead>
                                            <tr>
                                                <th>Tour</th>
                                                <th style={{ textAlign: 'center' }}>Khách</th>
                                                <th style={{ textAlign: 'right' }}>Doanh thu</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.topTours.map((t) => (
                                                <tr key={t.maTour}>
                                                    <td>
                                                        <div className="db-cell-main">{t.tenTour}</div>
                                                        <div className="db-cell-sub">
                                                            {t.diemDen} · {t.soDonHang} đơn
                                                        </div>
                                                    </td>
                                                    <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                                        {t.tongSoKhach}
                                                    </td>
                                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600 }}>
                                                        {formatCurrency(t.doanhThu)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div className="db-card">
                            <div className="db-card-header">
                                <h3 className="db-card-title">Đơn đặt tour gần đây</h3>
                                <Link to="/admin/orders" className="db-card-link">
                                    <span>Xem tất cả</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </div>

                            {!data.donHangGanDay || data.donHangGanDay.length === 0 ? (
                                <div className="db-empty">Chưa có đơn đặt tour nào.</div>
                            ) : (
                                <div className="db-table-wrap">
                                    <table className="db-table">
                                        <thead>
                                            <tr>
                                                <th>Đơn hàng</th>
                                                <th style={{ textAlign: 'right' }}>Thành tiền</th>
                                                <th>Trạng thái</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.donHangGanDay.map((o) => (
                                                <tr key={o.maDonHang}>
                                                    <td>
                                                        <div className="db-cell-main">
                                                            #{o.maDonHang} · {o.tenKhachHang}
                                                        </div>
                                                        <div className="db-cell-sub">
                                                            {o.tenTour} ({formatDateOnly(o.ngayDat)})
                                                        </div>
                                                    </td>
                                                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600 }}>
                                                        {formatCurrency(o.thanhTien)}
                                                    </td>
                                                    <td style={{ whiteSpace: 'nowrap' }}>
                                                        {renderOrderBadge(o.trangThai, o.tenTrangThai)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
}
