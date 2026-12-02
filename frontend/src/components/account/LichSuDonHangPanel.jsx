import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Receipt,
    CalendarClock,
    XCircle,
    Eye,
    X,
    CheckCircle2,
    AlertCircle,
    Users,
    Calendar,
    CreditCard,
    Star,
} from 'lucide-react';
import { donHangKhachApi } from '../../api/booking/donHangKhachApi';
import { parseAuthError } from '../../api/auth/authApi';

const TAB_TRANG_THAI = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'DA_XAC_NHAN', label: 'Đã xác nhận' },
    { id: 'HOAN_THANH', label: 'Hoàn thành' },
    { id: 'CHO_XU_LY', label: 'Chờ thanh toán' },
    { id: 'DA_HUY', label: 'Đã hủy' },
];

const dinhDangTien = (giaTri) => `${Number(giaTri || 0).toLocaleString('vi-VN')} đ`;

const dinhDangNgayGio = (giaTri) => {
    if (!giaTri) return '—';
    const d = new Date(giaTri);
    if (Number.isNaN(d.getTime())) return String(giaTri);
    return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const dinhDangNgay = (giaTri) => {
    if (!giaTri) return '—';
    const d = new Date(giaTri);
    if (Number.isNaN(d.getTime())) return String(giaTri);
    return d.toLocaleDateString('vi-VN');
};

function layMauTrangThai(trangThai) {
    if (trangThai === 'DA_XAC_NHAN') return { bg: '#dcfce7', color: '#15803d' };
    if (trangThai === 'DA_HUY') return { bg: '#fee2e2', color: '#b91c1c' };
    return { bg: '#fef3c7', color: '#b45309' };
}

export default function LichSuDonHangPanel() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [boLocTrangThai, setBoLocTrangThai] = useState('ALL');
    const [thongBao, setThongBao] = useState(null);

    // Hop thoai chi tiet / hoa don
    const [donChiTiet, setDonChiTiet] = useState(null);
    const [dangTaiChiTiet, setDangTaiChiTiet] = useState(false);

    // Hop thoai huy tour
    const [donDangHuy, setDonDangHuy] = useState(null);
    const [bieuMauHuy, setBieuMauHuy] = useState({
        lyDoHuy: '',
        nganHangHoanTien: '',
        tenChuTaiKhoan: '',
        soTaiKhoanHoanTien: '',
    });
    const [loiHuy, setLoiHuy] = useState({});
    const [thongBaoLoiHuy, setThongBaoLoiHuy] = useState('');

    // Hop thoai doi lich khoi hanh
    const [donDangDoiLich, setDonDangDoiLich] = useState(null);
    const [maLichMoiChon, setMaLichMoiChon] = useState('');
    const [phuongThucPhiDoi, setPhuongThucPhiDoi] = useState('CHUYEN_KHOAN');
    const [ghiChuDoiLich, setGhiChuDoiLich] = useState('');
    const [hanhKhachDoiLich, setHanhKhachDoiLich] = useState([]);
    const [loiDoiLich, setLoiDoiLich] = useState({});
    const [thongBaoLoiDoi, setThongBaoLoiDoi] = useState('');

    // Hop thoai danh gia tour hoan thanh
    const [donDangDanhGia, setDonDangDanhGia] = useState(null);
    const [soSaoChon, setSoSaoChon] = useState(5);
    const [noiDungDanhGia, setNoiDungDanhGia] = useState('');
    const [loiDanhGia, setLoiDanhGia] = useState('');

    // Lay danh sach don hang bang TanStack Query
    const { data: danhSachDon = [], isLoading: dangTai } = useQuery({
        queryKey: ['donHangCuaToi', boLocTrangThai],
        queryFn: async () => {
            const data = await donHangKhachApi.layDanhSachDonCuaToi(boLocTrangThai);
            return Array.isArray(data) ? data : [];
        },
        staleTime: 30 * 1000,
    });

    const huyDonMut = useMutation({
        mutationFn: ({ maDonHang, duLieu }) => donHangKhachApi.huyDonCuaToi(maDonHang, duLieu),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
        },
    });

    const doiLichMut = useMutation({
        mutationFn: ({ maDonHang, duLieu }) => donHangKhachApi.doiLichKhoiHanh(maDonHang, duLieu),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
        },
    });

    const danhGiaMut = useMutation({
        mutationFn: ({ maDonHang, payload, laChinhSua }) =>
            laChinhSua
                ? donHangKhachApi.capNhatDanhGiaDonHang(maDonHang, payload)
                : donHangKhachApi.guiDanhGiaDonHang(maDonHang, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['donHangCuaToi'] });
            queryClient.invalidateQueries({ queryKey: ['latestReviews'] });
            queryClient.invalidateQueries({ queryKey: ['tourReviews'] });
        },
    });

    const dangHuy = huyDonMut.isPending;
    const dangDoiLich = doiLichMut.isPending;
    const dangGuiDanhGia = danhGiaMut.isPending;

    const hienThongBao = (loai, noiDung) => {
        setThongBao({ loai, noiDung });
        setTimeout(() => setThongBao(null), 4500);
    };

    const moChiTiet = async (maDonHang) => {
        try {
            setDangTaiChiTiet(true);
            const data = await donHangKhachApi.layChiTietDonCuaToi(maDonHang);
            setDonChiTiet(data);
        } catch (err) {
            hienThongBao('error', parseAuthError(err, 'Không thể tải chi tiết đơn hàng.').message);
        } finally {
            setDangTaiChiTiet(false);
        }
    };

    const moHopThoaiHuy = async (maDonHang) => {
        try {
            setDangTaiChiTiet(true);
            const data = await donHangKhachApi.layChiTietDonCuaToi(maDonHang);
            setDonDangHuy(data);
            setBieuMauHuy({
                lyDoHuy: '',
                nganHangHoanTien: '',
                tenChuTaiKhoan: '',
                soTaiKhoanHoanTien: '',
            });
            setLoiHuy({});
            setThongBaoLoiHuy('');
        } catch (err) {
            hienThongBao('error', parseAuthError(err, 'Không thể tải thông tin hủy tour.').message);
        } finally {
            setDangTaiChiTiet(false);
        }
    };

    const moHopThoaiDoiLich = async (maDonHang) => {
        try {
            setDangTaiChiTiet(true);
            const data = await donHangKhachApi.layChiTietDonCuaToi(maDonHang);
            setDonDangDoiLich(data);
            const lichDauTien = data.lichKhoiHanhThayThe?.[0]?.maLichKhoiHanh;
            setMaLichMoiChon(lichDauTien ? String(lichDauTien) : '');
            setPhuongThucPhiDoi('CHUYEN_KHOAN');
            setGhiChuDoiLich(data.ghiChu || '');
            setHanhKhachDoiLich(
                (data.danhSachHanhKhach || []).map((hk) => ({
                    maHanhKhach: hk.maHanhKhach,
                    loaiHanhKhach: hk.loaiHanhKhach,
                    hoTen: hk.hoTen || '',
                    ngaySinh: hk.ngaySinh || '',
                    gioiTinh: hk.gioiTinh || 'Nam',
                    cccdHoChieu: hk.cccdHoChieu || '',
                }))
            );
            setLoiDoiLich({});
            setThongBaoLoiDoi('');
        } catch (err) {
            hienThongBao('error', parseAuthError(err, 'Không thể tải thông tin đổi lịch tour.').message);
        } finally {
            setDangTaiChiTiet(false);
        }
    };

    const xuLyXacNhanHuy = async (e) => {
        e.preventDefault();
        if (!donDangHuy || dangHuy) return;
        setLoiHuy({});
        setThongBaoLoiHuy('');

        const canTaiKhoanHoan =
            donDangHuy.trangThai === 'DA_XAC_NHAN' && Number(donDangHuy.soTienHoanDuKien || 0) > 0;
        const loi = {};
        if (bieuMauHuy.lyDoHuy.length > 1000) {
            loi.lyDoHuy = 'Lý do hủy tour không được vượt quá 1000 ký tự.';
        }
        if (canTaiKhoanHoan) {
            if (!bieuMauHuy.nganHangHoanTien.trim()) {
                loi.nganHangHoanTien = 'Vui lòng nhập tên ngân hàng nhận hoàn tiền.';
            }
            if (!bieuMauHuy.tenChuTaiKhoan.trim()) {
                loi.tenChuTaiKhoan = 'Vui lòng nhập tên chủ tài khoản.';
            }
            if (!/^[0-9]{6,20}$/.test(bieuMauHuy.soTaiKhoanHoanTien.trim())) {
                loi.soTaiKhoanHoanTien = 'Số tài khoản phải gồm từ 6 đến 20 chữ số.';
            }
        }
        if (Object.keys(loi).length > 0) {
            setLoiHuy(loi);
            setThongBaoLoiHuy('Vui lòng kiểm tra lại các trường bị báo lỗi bên dưới.');
            return;
        }

        try {
            await huyDonMut.mutateAsync({
                maDonHang: donDangHuy.maDonHang,
                duLieu: bieuMauHuy,
            });
            setDonDangHuy(null);
            hienThongBao(
                'success',
                canTaiKhoanHoan
                    ? 'Hủy tour thành công! Quản trị viên sẽ kiểm tra và chuyển khoản hoàn tiền theo thông tin bạn cung cấp.'
                    : 'Hủy tour thành công!'
            );
        } catch (err) {
            const parsed = parseAuthError(err, 'Không thể hủy đơn hàng.');
            setLoiHuy(parsed.fieldErrors || {});
            setThongBaoLoiHuy(parsed.message);
        }
    };

    const xuLyXacNhanDoiLich = async (e) => {
        e.preventDefault();
        if (!donDangDoiLich || dangDoiLich) return;
        setLoiDoiLich({});
        setThongBaoLoiDoi('');

        if (!maLichMoiChon) {
            setLoiDoiLich({ maLichKhoiHanhMoi: 'Vui lòng chọn lịch khởi hành mới.' });
            setThongBaoLoiDoi('Vui lòng chọn lịch khởi hành mới.');
            return;
        }

        try {
            await doiLichMut.mutateAsync({
                maDonHang: donDangDoiLich.maDonHang,
                duLieu: {
                    maLichKhoiHanhMoi: Number(maLichMoiChon),
                    phuongThucThanhToan: phuongThucPhiDoi,
                    ghiChu: ghiChuDoiLich,
                    danhSachHanhKhach: hanhKhachDoiLich,
                },
            });
            setDonDangDoiLich(null);
            hienThongBao('success', 'Đổi lịch khởi hành và thanh toán phí dịch vụ 200.000 đ thành công!');
        } catch (err) {
            const parsed = parseAuthError(err, 'Không thể đổi lịch khởi hành.');
            setLoiDoiLich(parsed.fieldErrors || {});
            setThongBaoLoiDoi(parsed.message);
        }
    };

    const moHopThoaiDanhGia = (don) => {
        setDonDangDanhGia(don);
        setSoSaoChon(don.danhGia?.soSao || 5);
        setNoiDungDanhGia(don.danhGia?.binhLuan || '');
        setLoiDanhGia('');
    };

    const xuLyGuiDanhGia = async (e) => {
        e.preventDefault();
        if (!donDangDanhGia || dangGuiDanhGia) return;
        setLoiDanhGia('');

        if (soSaoChon < 1 || soSaoChon > 5) {
            setLoiDanhGia('Vui lòng chọn số sao từ 1 đến 5.');
            return;
        }
        if (noiDungDanhGia.trim().length > 1000) {
            setLoiDanhGia('Nội dung đánh giá không được vượt quá 1000 ký tự.');
            return;
        }

        const laChinhSua = Boolean(donDangDanhGia.daDanhGia);
        try {
            await danhGiaMut.mutateAsync({
                maDonHang: donDangDanhGia.maDonHang,
                payload: {
                    soSao: soSaoChon,
                    binhLuan: noiDungDanhGia.trim(),
                },
                laChinhSua,
            });
            setDonDangDanhGia(null);
            hienThongBao(
                'success',
                laChinhSua
                    ? 'Cập nhật đánh giá thành công!'
                    : 'Cảm ơn bạn đã gửi đánh giá cho chuyến đi!'
            );
        } catch (err) {
            setLoiDanhGia(
                parseAuthError(
                    err,
                    laChinhSua ? 'Không thể cập nhật đánh giá lúc này.' : 'Không thể gửi đánh giá lúc này.'
                ).message
            );
        }
    };

    return (
        <div>
            {thongBao && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 14px',
                        borderRadius: 10,
                        marginBottom: 14,
                        background: thongBao.loai === 'success' ? '#f0fdf4' : '#fef2f2',
                        border: `1px solid ${thongBao.loai === 'success' ? '#bbf7d0' : '#fecaca'}`,
                        color: thongBao.loai === 'success' ? '#166534' : '#991b1b',
                        fontSize: 13.5,
                        fontWeight: 600,
                    }}
                >
                    {thongBao.loai === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                    <span>{thongBao.noiDung}</span>
                </div>
            )}

            {/* Bo loc trang thai */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {TAB_TRANG_THAI.map((tab) => {
                    const dangChon = boLocTrangThai === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setBoLocTrangThai(tab.id)}
                            style={{
                                padding: '8px 14px',
                                borderRadius: 999,
                                border: dangChon ? '1px solid #0f172a' : '1px solid #cbd5e1',
                                background: dangChon ? '#0f172a' : '#ffffff',
                                color: dangChon ? '#ffffff' : '#334155',
                                fontWeight: 600,
                                fontSize: 13.5,
                                cursor: 'pointer',
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {dangTai ? (
                <div style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                    Đang tải lịch sử đặt tour...
                </div>
            ) : danhSachDon.length === 0 ? (
                <div
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 14,
                        padding: 36,
                        textAlign: 'center',
                        color: '#64748b',
                    }}
                >
                    Bạn chưa có đơn đặt tour nào trong mục này.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {danhSachDon.map((don) => {
                        const mau = layMauTrangThai(don.trangThai);
                        return (
                            <div
                                key={don.maDonHang}
                                style={{
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 14,
                                    padding: 16,
                                    display: 'flex',
                                    gap: 16,
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                }}
                            >
                                {don.hinhAnhTour && (
                                    <img
                                        src={don.hinhAnhTour}
                                        alt={don.tenTour}
                                        style={{
                                            width: 112,
                                            height: 84,
                                            borderRadius: 10,
                                            objectFit: 'cover',
                                            background: '#f1f5f9',
                                        }}
                                    />
                                )}

                                <div style={{ flex: 1, minWidth: 220 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                        <strong style={{ color: '#0f172a', fontSize: 15 }}>
                                            Đơn #{don.maDonHang}
                                        </strong>
                                        <span
                                            style={{
                                                padding: '3px 10px',
                                                borderRadius: 999,
                                                fontSize: 12,
                                                fontWeight: 700,
                                                background: mau.bg,
                                                color: mau.color,
                                            }}
                                        >
                                            {don.tenTrangThai}
                                        </span>
                                        {don.trangThai === 'DA_HUY' && Number(don.soTienHoan || 0) > 0 && (
                                            <span
                                                style={{
                                                    padding: '3px 9px',
                                                    borderRadius: 999,
                                                    fontSize: 11.5,
                                                    fontWeight: 600,
                                                    background: don.daHoanTien ? '#dcfce7' : '#e0f2fe',
                                                    color: don.daHoanTien ? '#15803d' : '#0369a1',
                                                }}
                                            >
                                                {don.daHoanTien ? 'Đã hoàn tiền' : 'Chờ hoàn tiền'}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ fontWeight: 700, color: '#0f172a', marginTop: 4, fontSize: 15.5 }}>
                                        {don.tenTour}
                                    </div>

                                    <div
                                        style={{
                                            display: 'flex',
                                            gap: 14,
                                            flexWrap: 'wrap',
                                            fontSize: 13,
                                            color: '#64748b',
                                            marginTop: 6,
                                        }}
                                    >
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                            <Calendar size={14} /> Khởi hành: {dinhDangNgay(don.ngayKhoiHanh)}
                                        </span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                            <Users size={14} /> {don.tongSoKhach} khách
                                        </span>
                                        <span>Đặt ngày: {dinhDangNgay(don.ngayDat)}</span>
                                    </div>

                                    {don.daDanhGia && don.danhGia && (
                                        <div
                                            style={{
                                                marginTop: 8,
                                                padding: '6px 10px',
                                                borderRadius: 8,
                                                background: '#f8fafc',
                                                border: '1px solid #e2e8f0',
                                                fontSize: 12.5,
                                                color: '#334155',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 6,
                                                flexWrap: 'wrap',
                                            }}
                                        >
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#d97706', fontWeight: 700 }}>
                                                <Star size={13} fill="#f59e0b" color="#f59e0b" />
                                                {don.danhGia.soSao}/5
                                            </span>
                                            {don.danhGia.binhLuan ? (
                                                <span style={{ color: '#475569' }}>
                                                    “{don.danhGia.binhLuan.length > 90
                                                        ? `${don.danhGia.binhLuan.slice(0, 90)}...`
                                                        : don.danhGia.binhLuan}”
                                                </span>
                                            ) : (
                                                <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Không có nhận xét</span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                                    <div style={{ fontSize: 17, fontWeight: 800, color: '#dc2626' }}>
                                        {dinhDangTien(don.thanhTien)}
                                    </div>

                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        {don.trangThai === 'CHO_XU_LY' && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const method = don.phuongThucThanhToan === 'VNPAY' ? 'VNPAY' : 'VIETQR';
                                                    navigate(`/payment/${don.maDonHang}?method=${method}`);
                                                }}
                                                style={nutThanhToanNho}
                                            >
                                                <CreditCard size={14} />
                                                <span>Thanh toán</span>
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            disabled={dangTaiChiTiet}
                                            onClick={() => moChiTiet(don.maDonHang)}
                                            style={nutVienNho}
                                        >
                                            <Eye size={14} />
                                            <span>Chi tiết / Hóa đơn</span>
                                        </button>

                                        {don.coTheDoiLich && (
                                            <button
                                                type="button"
                                                disabled={dangTaiChiTiet}
                                                onClick={() => moHopThoaiDoiLich(don.maDonHang)}
                                                style={nutXanhNho}
                                            >
                                                <CalendarClock size={14} />
                                                <span>Đổi lịch</span>
                                            </button>
                                        )}

                                        {don.coTheHuy && (
                                            <button
                                                type="button"
                                                disabled={dangTaiChiTiet}
                                                onClick={() => moHopThoaiHuy(don.maDonHang)}
                                                style={nutDoNho}
                                            >
                                                <XCircle size={14} />
                                                <span>Hủy tour</span>
                                            </button>
                                        )}

                                        {don.coTheDanhGia && (
                                            <button
                                                type="button"
                                                onClick={() => moHopThoaiDanhGia(don)}
                                                style={nutDanhGiaNho}
                                            >
                                                <Star size={14} fill="#f59e0b" color="#b45309" />
                                                <span>Đánh giá</span>
                                            </button>
                                        )}

                                        {don.daDanhGia && (
                                            <button
                                                type="button"
                                                onClick={() => moHopThoaiDanhGia(don)}
                                                style={nhanDaDanhGia}
                                            >
                                                <CheckCircle2 size={14} />
                                                <span>
                                                    {don.danhGia?.soSao ? `${don.danhGia.soSao}★ · ` : ''}Xem / Sửa đánh giá
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Hop thoai chi tiet don hang va hoa don */}
            {donChiTiet && (
                <div style={lopNenModal} onClick={() => setDonChiTiet(null)}>
                    <div style={{ ...khungModal, maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
                        <div style={tieuDeModal}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Receipt size={20} color="#0f172a" />
                                <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>
                                    Chi tiết & Hóa đơn #{donChiTiet.maDonHang}
                                </h3>
                            </div>
                            <button type="button" onClick={() => setDonChiTiet(null)} style={nutDongModal}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14 }}>
                            <div style={oThongTin}>
                                <div><strong>Tour:</strong> {donChiTiet.tenTour}</div>
                                <div><strong>Khởi hành:</strong> {dinhDangNgayGio(donChiTiet.ngayKhoiHanh)}</div>
                                <div><strong>Khách sạn:</strong> {donChiTiet.tenKhachSan || 'Theo lịch trình'}</div>
                                <div>
                                    <strong>Số khách:</strong> {donChiTiet.soLuongNguoiLon} người lớn, {donChiTiet.soLuongTreEm} trẻ em, {donChiTiet.soLuongEmBe} em bé
                                </div>
                                {donChiTiet.ghiChu && <div><strong>Ghi chú:</strong> {donChiTiet.ghiChu}</div>}
                            </div>

                            <div style={oThongTin}>
                                <div style={{ fontWeight: 700, marginBottom: 6 }}>Danh sách hành khách</div>
                                {(donChiTiet.danhSachHanhKhach || []).map((hk, i) => (
                                    <div key={hk.maHanhKhach || i} style={{ padding: '4px 0', borderBottom: '1px solid #e2e8f0' }}>
                                        #{i + 1} <strong>{hk.hoTen}</strong> ({hk.loaiHanhKhach}) · NS: {dinhDangNgay(hk.ngaySinh)} · {hk.gioiTinh}
                                        {hk.cccdHoChieu ? ` · CCCD/HC: ${hk.cccdHoChieu}` : ''}
                                    </div>
                                ))}
                            </div>

                            <div style={oThongTin}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Tổng tiền:</span>
                                    <span>{dinhDangTien(donChiTiet.tongTien)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                                    <span>Giảm giá {donChiTiet.tenKhuyenMai ? `(${donChiTiet.tenKhuyenMai})` : ''}:</span>
                                    <span>-{dinhDangTien(donChiTiet.tienGiam)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, marginTop: 6 }}>
                                    <span>Thành tiền:</span>
                                    <span style={{ color: '#dc2626' }}>{dinhDangTien(donChiTiet.thanhTien)}</span>
                                </div>
                            </div>

                            {donChiTiet.danhSachThanhToan?.length > 0 && (
                                <div style={oThongTin}>
                                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Lịch sử giao dịch thanh toán</div>
                                    {donChiTiet.danhSachThanhToan.map((tt) => (
                                        <div key={tt.maThanhToan} style={{ fontSize: 13, padding: '4px 0' }}>
                                            {tt.maGiaoDich} · {tt.phuongThuc} · <strong>{dinhDangTien(tt.soTien)}</strong> · {tt.trangThai} ({dinhDangNgayGio(tt.thoiGian)})
                                        </div>
                                    ))}
                                </div>
                            )}

                            {donChiTiet.trangThai === 'DA_HUY' && (
                                <div style={{ ...oThongTin, background: '#fef2f2', borderColor: '#fecaca' }}>
                                    <div style={{ fontWeight: 700, color: '#991b1b' }}>Thông tin hủy & hoàn tiền</div>
                                    <div>Ngày hủy: {dinhDangNgayGio(donChiTiet.ngayHuy)}</div>
                                    <div>Lý do: {donChiTiet.lyDoHuy}</div>
                                    <div>Phí phạt hủy: {dinhDangTien(donChiTiet.tienPhatHuy)}</div>
                                    <div>Số tiền hoàn: <strong>{dinhDangTien(donChiTiet.soTienHoan)}</strong></div>
                                    {donChiTiet.soTaiKhoanHoanTien && (
                                        <div>
                                            TK nhận hoàn: {donChiTiet.nganHangHoanTien} - {donChiTiet.soTaiKhoanHoanTien} ({donChiTiet.tenChuTaiKhoan})
                                        </div>
                                    )}
                                    <div>Trạng thái hoàn tiền: <strong>{donChiTiet.daHoanTien ? 'Đã hoàn tiền' : 'Chờ admin chuyển khoản'}</strong></div>
                                </div>
                            )}
                            {donChiTiet.trangThai === 'CHO_XU_LY' && (
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const pt = donChiTiet.danhSachThanhToan?.[0]?.phuongThuc;
                                            const method = pt === 'VNPAY' ? 'VNPAY' : 'VIETQR';
                                            setDonChiTiet(null);
                                            navigate(`/payment/${donChiTiet.maDonHang}?method=${method}`);
                                        }}
                                        style={nutThanhToanNho}
                                    >
                                        <CreditCard size={15} />
                                        <span>Thanh toán ngay</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Hop thoai huy tour */}
            {donDangHuy && (
                <div style={lopNenModal} onClick={() => setDonDangHuy(null)}>
                    <div style={{ ...khungModal, maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
                        <div style={tieuDeModal}>
                            <h3 style={{ margin: 0, fontSize: 18, color: '#b91c1c' }}>
                                Hủy đơn đặt tour #{donDangHuy.maDonHang}
                            </h3>
                            <button type="button" onClick={() => setDonDangHuy(null)} style={nutDongModal}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ ...oThongTin, marginBottom: 14, fontSize: 13.5 }}>
                            <div><strong>Tour:</strong> {donDangHuy.tenTour}</div>
                            <div><strong>Ngày khởi hành:</strong> {dinhDangNgay(donDangHuy.ngayKhoiHanh)}</div>
                            <div><strong>Thành tiền đơn:</strong> {dinhDangTien(donDangHuy.thanhTien)}</div>
                            <div><strong>Phí phạt dự kiến:</strong> <strong style={{ color: '#b91c1c' }}>{dinhDangTien(donDangHuy.phiHuyDuKien)}</strong></div>
                            <div><strong>Số tiền hoàn lại:</strong> <strong style={{ color: '#15803d' }}>{dinhDangTien(donDangHuy.soTienHoanDuKien)}</strong></div>
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                                Quy định: Hủy trước ≥ 30 ngày hoàn 100%; 15–29 ngày phạt 50%; dưới 15 ngày không hoàn tiền.
                            </div>
                        </div>

                        {thongBaoLoiHuy && <div style={oBaoLoi}>{thongBaoLoiHuy}</div>}

                        <form onSubmit={xuLyXacNhanHuy} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {donDangHuy.trangThai === 'DA_XAC_NHAN' && Number(donDangHuy.soTienHoanDuKien || 0) > 0 && (
                                <>
                                    <ONhapLieu
                                        nhan="Ngân hàng nhận hoàn tiền *"
                                        goiY="VD: Vietcombank, MBBank, ACB..."
                                        giaTri={bieuMauHuy.nganHangHoanTien}
                                        khiThayDoi={(v) => setBieuMauHuy((p) => ({ ...p, nganHangHoanTien: v }))}
                                        loi={loiHuy.nganHangHoanTien}
                                    />
                                    <ONhapLieu
                                        nhan="Số tài khoản nhận hoàn tiền *"
                                        goiY="6 - 20 chữ số"
                                        giaTri={bieuMauHuy.soTaiKhoanHoanTien}
                                        khiThayDoi={(v) => setBieuMauHuy((p) => ({ ...p, soTaiKhoanHoanTien: v.replace(/[^0-9]/g, '') }))}
                                        loi={loiHuy.soTaiKhoanHoanTien}
                                    />
                                    <ONhapLieu
                                        nhan="Tên chủ tài khoản *"
                                        goiY="NGUYEN VAN A"
                                        giaTri={bieuMauHuy.tenChuTaiKhoan}
                                        khiThayDoi={(v) => setBieuMauHuy((p) => ({ ...p, tenChuTaiKhoan: v }))}
                                        loi={loiHuy.tenChuTaiKhoan}
                                    />
                                </>
                            )}

                            <div>
                                <label style={kieuNhan}>Lý do hủy tour (tùy chọn)</label>
                                <textarea
                                    rows={3}
                                    maxLength={1000}
                                    value={bieuMauHuy.lyDoHuy}
                                    onChange={(e) => setBieuMauHuy((p) => ({ ...p, lyDoHuy: e.target.value }))}
                                    placeholder="Nhập lý do hủy chuyến đi..."
                                    style={kieuONhap(loiHuy.lyDoHuy)}
                                />
                                {loiHuy.lyDoHuy && <div style={kieuChuLoi}>{loiHuy.lyDoHuy}</div>}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                <button type="button" onClick={() => setDonDangHuy(null)} style={nutVienNho}>
                                    Quay lại
                                </button>
                                <button type="submit" disabled={dangHuy} style={nutDoDam}>
                                    {dangHuy ? 'Đang xử lý...' : 'Xác nhận hủy tour'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Hop thoai doi lich khoi hanh */}
            {donDangDoiLich && (
                <div style={lopNenModal} onClick={() => setDonDangDoiLich(null)}>
                    <div style={{ ...khungModal, maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
                        <div style={tieuDeModal}>
                            <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>
                                Đổi lịch khởi hành — Đơn #{donDangDoiLich.maDonHang}
                            </h3>
                            <button type="button" onClick={() => setDonDangDoiLich(null)} style={nutDongModal}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ ...oThongTin, marginBottom: 14, fontSize: 13.5 }}>
                            <div><strong>Tour:</strong> {donDangDoiLich.tenTour}</div>
                            <div><strong>Lịch hiện tại:</strong> {dinhDangNgay(donDangDoiLich.ngayKhoiHanh)} ({donDangDoiLich.tongSoKhach} khách)</div>
                            <div><strong>Phí dịch vụ đổi lịch:</strong> <strong style={{ color: '#dc2626' }}>{dinhDangTien(donDangDoiLich.phiDoiLich || 200000)}</strong></div>
                        </div>

                        {thongBaoLoiDoi && <div style={oBaoLoi}>{thongBaoLoiDoi}</div>}

                        {(!donDangDoiLich.lichKhoiHanhThayThe || donDangDoiLich.lichKhoiHanhThayThe.length === 0) ? (
                            <div style={{ padding: 16, borderRadius: 10, background: '#fef3c7', color: '#92400e', fontSize: 14 }}>
                                Hiện không có lịch khởi hành thay thế nào khác còn đủ chỗ cho tour này.
                            </div>
                        ) : (
                            <form onSubmit={xuLyXacNhanDoiLich} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div>
                                    <label style={kieuNhan}>Chọn ngày khởi hành mới *</label>
                                    <select
                                        value={maLichMoiChon}
                                        onChange={(e) => setMaLichMoiChon(e.target.value)}
                                        style={kieuONhap(loiDoiLich.maLichKhoiHanhMoi)}
                                    >
                                        {donDangDoiLich.lichKhoiHanhThayThe.map((lich) => (
                                            <option key={lich.maLichKhoiHanh} value={String(lich.maLichKhoiHanh)}>
                                                {dinhDangNgay(lich.ngayKhoiHanh)} → {dinhDangNgay(lich.ngayKetThuc)} (Còn {lich.soChoConLai} chỗ · {lich.tenKhachSan})
                                            </option>
                                        ))}
                                    </select>
                                    {loiDoiLich.maLichKhoiHanhMoi && (
                                        <div style={kieuChuLoi}>{loiDoiLich.maLichKhoiHanhMoi}</div>
                                    )}
                                </div>

                                <div>
                                    <label style={kieuNhan}>Phương thức thanh toán phí đổi lịch (200.000 đ)</label>
                                    <select
                                        value={phuongThucPhiDoi}
                                        onChange={(e) => setPhuongThucPhiDoi(e.target.value)}
                                        style={kieuONhap(false)}
                                    >
                                        <option value="CHUYEN_KHOAN">Chuyển khoản VietQR</option>
                                        <option value="VNPAY">VNPAY</option>
                                        <option value="MOMO">MoMo</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={kieuNhan}>Cập nhật thông tin hành khách (nếu cần)</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        {hanhKhachDoiLich.map((hk, idx) => (
                                            <div key={hk.maHanhKhach || idx} style={{ ...oThongTin, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                <ONhapLieu
                                                    nhan={`Hành khách #${idx + 1} (${hk.loaiHanhKhach})`}
                                                    giaTri={hk.hoTen}
                                                    khiThayDoi={(v) =>
                                                        setHanhKhachDoiLich((prev) =>
                                                            prev.map((it, i) => (i === idx ? { ...it, hoTen: v } : it))
                                                        )
                                                    }
                                                    loi={loiDoiLich[`p_${idx}_hoTen`]}
                                                />
                                                <ONhapLieu
                                                    nhan="Ngày sinh"
                                                    loai="date"
                                                    giaTri={hk.ngaySinh}
                                                    khiThayDoi={(v) =>
                                                        setHanhKhachDoiLich((prev) =>
                                                            prev.map((it, i) => (i === idx ? { ...it, ngaySinh: v } : it))
                                                        )
                                                    }
                                                    loi={loiDoiLich[`p_${idx}_ngaySinh`]}
                                                />
                                                <ONhapLieu
                                                    nhan="CCCD / Hộ chiếu"
                                                    giaTri={hk.cccdHoChieu}
                                                    khiThayDoi={(v) =>
                                                        setHanhKhachDoiLich((prev) =>
                                                            prev.map((it, i) => (i === idx ? { ...it, cccdHoChieu: v } : it))
                                                        )
                                                    }
                                                    loi={loiDoiLich[`p_${idx}_cccdHoChieu`]}
                                                />
                                                <div>
                                                    <label style={kieuNhan}>Giới tính</label>
                                                    <select
                                                        value={hk.gioiTinh}
                                                        onChange={(e) =>
                                                            setHanhKhachDoiLich((prev) =>
                                                                prev.map((it, i) => (i === idx ? { ...it, gioiTinh: e.target.value } : it))
                                                            )
                                                        }
                                                        style={kieuONhap(false)}
                                                    >
                                                        <option value="Nam">Nam</option>
                                                        <option value="Nữ">Nữ</option>
                                                        <option value="Khác">Khác</option>
                                                    </select>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label style={kieuNhan}>Ghi chú</label>
                                    <input
                                        type="text"
                                        maxLength={350}
                                        value={ghiChuDoiLich}
                                        onChange={(e) => setGhiChuDoiLich(e.target.value)}
                                        style={kieuONhap(false)}
                                    />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                    <button type="button" onClick={() => setDonDangDoiLich(null)} style={nutVienNho}>
                                        Hủy
                                    </button>
                                    <button type="submit" disabled={dangDoiLich} style={nutChinhDam}>
                                        {dangDoiLich ? 'Đang xử lý...' : 'Xác nhận đổi lịch & Thanh toán 200.000 đ'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Hop thoai danh gia tour hoan thanh */}
            {donDangDanhGia && (
                <div style={lopNenModal} onClick={() => setDonDangDanhGia(null)}>
                    <div style={{ ...khungModal, maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
                        <div style={tieuDeModal}>
                            <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>
                                {donDangDanhGia.daDanhGia ? 'Đánh giá của bạn' : 'Đánh giá chuyến đi'} — Đơn #{donDangDanhGia.maDonHang}
                            </h3>
                            <button type="button" onClick={() => setDonDangDanhGia(null)} style={nutDongModal}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ ...oThongTin, marginBottom: 14, fontSize: 13.5 }}>
                            <div><strong>Tour:</strong> {donDangDanhGia.tenTour}</div>
                            <div><strong>Khởi hành:</strong> {dinhDangNgay(donDangDanhGia.ngayKhoiHanh)}</div>
                            {donDangDanhGia.daDanhGia && donDangDanhGia.danhGia?.ngayTao && (
                                <div><strong>Đánh giá gần nhất:</strong> {dinhDangNgay(donDangDanhGia.danhGia.ngayTao)}</div>
                            )}
                        </div>

                        {loiDanhGia && <div style={oBaoLoi}>{loiDanhGia}</div>}

                        <form onSubmit={xuLyGuiDanhGia} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div>
                                <label style={kieuNhan}>Mức độ hài lòng của bạn *</label>
                                <div style={{ display: 'flex', gap: 6, padding: '6px 0' }}>
                                    {[1, 2, 3, 4, 5].map((sao) => (
                                        <button
                                            key={sao}
                                            type="button"
                                            onClick={() => setSoSaoChon(sao)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: 4,
                                            }}
                                            aria-label={`Chọn ${sao} sao`}
                                        >
                                            <Star
                                                size={30}
                                                fill={sao <= soSaoChon ? '#f59e0b' : 'none'}
                                                color={sao <= soSaoChon ? '#f59e0b' : '#cbd5e1'}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label style={kieuNhan}>Nhận xét về tour (tùy chọn)</label>
                                <textarea
                                    rows={4}
                                    maxLength={1000}
                                    value={noiDungDanhGia}
                                    onChange={(e) => setNoiDungDanhGia(e.target.value)}
                                    placeholder="Chia sẻ trải nghiệm về lịch trình, hướng dẫn viên, khách sạn..."
                                    style={kieuONhap(false)}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                <button type="button" onClick={() => setDonDangDanhGia(null)} style={nutVienNho}>
                                    Hủy
                                </button>
                                <button type="submit" disabled={dangGuiDanhGia} style={nutChinhDam}>
                                    {dangGuiDanhGia
                                        ? (donDangDanhGia.daDanhGia ? 'Đang lưu...' : 'Đang gửi...')
                                        : (donDangDanhGia.daDanhGia ? 'Lưu thay đổi' : 'Gửi đánh giá')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function ONhapLieu({ nhan, giaTri, khiThayDoi, loai = 'text', goiY = '', loi }) {
    return (
        <div>
            <label style={kieuNhan}>{nhan}</label>
            <input
                type={loai}
                value={giaTri}
                placeholder={goiY}
                onChange={(e) => khiThayDoi(e.target.value)}
                style={kieuONhap(loi)}
            />
            {loi && <div style={kieuChuLoi}>{loi}</div>}
        </div>
    );
}

const kieuNhan = { display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 };
const kieuChuLoi = { color: '#dc2626', fontSize: 12, marginTop: 3 };
const kieuONhap = (coLoi) => ({
    width: '100%',
    boxSizing: 'border-box',
    padding: '9px 11px',
    borderRadius: 8,
    border: `1px solid ${coLoi ? '#dc2626' : '#cbd5e1'}`,
    background: coLoi ? '#fef2f2' : '#ffffff',
    fontSize: 13.5,
    color: '#0f172a',
});
const oThongTin = {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    padding: 12,
};
const nutVienNho = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '7px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: 600,
    fontSize: 13,
    cursor: 'pointer',
};
const nutThanhToanNho = {
    ...nutVienNho,
    border: '1px solid #16a34a',
    background: '#16a34a',
    color: '#ffffff',
};
const nutDanhGiaNho = {
    ...nutVienNho,
    border: '1px solid #fde68a',
    background: '#fffbeb',
    color: '#b45309',
};
const nhanDaDanhGia = {
    ...nutVienNho,
    border: '1px solid #bbf7d0',
    background: '#f0fdf4',
    color: '#15803d',
};
const nutXanhNho = {
    ...nutVienNho,
    border: '1px solid #bfdbfe',
    background: '#eff6ff',
    color: '#1d4ed8',
};
const nutDoNho = {
    ...nutVienNho,
    border: '1px solid #fecaca',
    background: '#fef2f2',
    color: '#dc2626',
};
const nutChinhDam = {
    padding: '10px 16px',
    borderRadius: 9,
    border: 'none',
    background: '#0f172a',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: 13.5,
    cursor: 'pointer',
};
const nutDoDam = {
    ...nutChinhDam,
    background: '#dc2626',
};
const lopNenModal = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 1300,
};
const khungModal = {
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 16,
    padding: 20,
    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
};
const tieuDeModal = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
};
const nutDongModal = {
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: 'none',
    background: '#f1f5f9',
    color: '#334155',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
};
const oBaoLoi = {
    padding: '10px 12px',
    borderRadius: 8,
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#991b1b',
    fontSize: 13,
    marginBottom: 12,
};
