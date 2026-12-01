import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, Plus, Minus } from 'lucide-react';
import {
    useGioHang,
    useCapNhatGioHang,
    useXoaKhoiGio,
    useXoaSachGio,
} from '../hooks/useGioHang';
import ConfirmModal from '../components/common/ConfirmModal';
import { useAuth } from '../context/AuthContext';

const formatVND = (val) => {
    if (val === null || val === undefined) return '0 đ';
    return `${Number(val).toLocaleString('vi-VN')} đ`;
};

const formatDate = (val) => {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString('vi-VN');
};

export default function CartPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { data: items = [], isLoading, isError } = useGioHang();
    const updateMut = useCapNhatGioHang();
    const deleteMut = useXoaKhoiGio();
    const clearMut = useXoaSachGio();

    const [errorMsg, setErrorMsg] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [confirmClear, setConfirmClear] = useState(false);
    const [selectedMaLichKH, setSelectedMaLichKH] = useState(null);
    const [hienYeuCauDangNhap, setHienYeuCauDangNhap] = useState(false);

    useEffect(() => {
        if (!items || items.length === 0) {
            setSelectedMaLichKH(null);
            return;
        }
        const exists = items.some((it) => it.maLichKhoiHanh === selectedMaLichKH);
        if (!exists) {
            setSelectedMaLichKH(items[0].maLichKhoiHanh);
        }
    }, [items, selectedMaLichKH]);

    const selectedItem =
        (items || []).find((it) => it.maLichKhoiHanh === selectedMaLichKH) || items[0] || null;
    const tongTienChon = Number(selectedItem?.tongTien || 0);

    const handleAdjust = async (item, field, delta) => {
        setErrorMsg('');
        const payload = {
            soLuongNguoiLon: item.soLuongNguoiLon || 0,
            soLuongTreEm: item.soLuongTreEm || 0,
            soLuongEmBe: item.soLuongEmBe || 0,
        };
        payload[field] = Math.max(0, payload[field] + delta);

        try {
            await updateMut.mutateAsync({ maLichKhoiHanh: item.maLichKhoiHanh, payload });
        } catch (err) {
            setErrorMsg(err?.response?.data?.message || 'Không thể cập nhật số lượng.');
        }
    };

    return (
        <div style={{ maxWidth: 1080, margin: '36px auto', padding: '0 20px', minHeight: '60vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h1 style={{ margin: 0, fontSize: 26, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ShoppingCart size={26} />
                    <span>Giỏ hàng của bạn ({items.length})</span>
                </h1>
                {items.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        style={{
                            padding: '8px 14px',
                            borderRadius: 8,
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#dc2626',
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Xóa tất cả
                    </button>
                )}
            </div>

            {errorMsg && (
                <div
                    style={{
                        padding: '10px 14px',
                        marginBottom: 16,
                        borderRadius: 8,
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#991b1b',
                        fontSize: 14,
                    }}
                >
                    {errorMsg}
                </div>
            )}

            {isLoading ? (
                <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>Đang tải giỏ hàng...</div>
            ) : isError ? (
                <div style={{ textAlign: 'center', padding: 48, color: '#dc2626' }}>
                    Không thể tải giỏ hàng. Vui lòng thử lại sau.
                </div>
            ) : items.length === 0 ? (
                <div
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 12,
                        padding: '48px 20px',
                        textAlign: 'center',
                    }}
                >
                    <ShoppingCart size={48} color="#cbd5e1" style={{ marginBottom: 12 }} />
                    <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>Giỏ hàng đang trống</h3>
                    <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: 14 }}>
                        Hãy khám phá các tour du lịch và thêm lịch khởi hành bạn yêu thích vào giỏ nhé.
                    </p>
                    <Link
                        to="/find-your-tour"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '10px 20px',
                            borderRadius: 8,
                            background: '#0f172a',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: 14,
                        }}
                    >
                        <span>Tìm tour ngay</span>
                        <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {items.map((item) => {
                        const isSelected = selectedItem?.maLichKhoiHanh === item.maLichKhoiHanh;
                        return (
                            <div
                                key={item.maLichKhoiHanh}
                                onClick={() => setSelectedMaLichKH(item.maLichKhoiHanh)}
                                style={{
                                    display: 'flex',
                                    gap: 16,
                                    background: isSelected ? '#f8fafc' : '#ffffff',
                                    border: isSelected ? '2px solid #0f172a' : '1px solid #e2e8f0',
                                    borderRadius: 12,
                                    padding: 16,
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    cursor: 'pointer',
                                    transition: 'border-color 0.15s ease',
                                }}
                            >
                                <input
                                    type="radio"
                                    name="selectedCartTour"
                                    checked={isSelected}
                                    onChange={() => setSelectedMaLichKH(item.maLichKhoiHanh)}
                                    onClick={(e) => e.stopPropagation()}
                                    aria-label={`Chọn tour ${item.tenTour}`}
                                    style={{
                                        width: 18,
                                        height: 18,
                                        accentColor: '#0f172a',
                                        cursor: 'pointer',
                                    }}
                                />
                                <img
                                    src={item.hinhAnh || 'https://placehold.co/120x90?text=Tour'}
                                    alt={item.tenTour}
                                    style={{
                                        width: 120,
                                        height: 90,
                                        objectFit: 'cover',
                                        borderRadius: 8,
                                        background: '#f1f5f9',
                                    }}
                                />
                                <div style={{ flex: 1, minWidth: 220 }}>
                                    <Link
                                        to={`/tour/${item.maTour}`}
                                        onClick={(e) => e.stopPropagation()}
                                        style={{
                                            fontSize: 16,
                                            fontWeight: 700,
                                            color: '#0f172a',
                                            textDecoration: 'none',
                                        }}
                                    >
                                        {item.tenTour}
                                    </Link>
                                    <div style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>
                                        Khởi hành: <strong>{formatDate(item.ngayKhoiHanh)}</strong>
                                    </div>
                                    <div
                                        style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <QtyBox
                                            label="Người lớn"
                                            unitPrice={item.giaNguoiLon}
                                            value={item.soLuongNguoiLon || 0}
                                            onDec={() => handleAdjust(item, 'soLuongNguoiLon', -1)}
                                            onInc={() => handleAdjust(item, 'soLuongNguoiLon', 1)}
                                        />
                                        <QtyBox
                                            label="Trẻ em"
                                            unitPrice={item.giaTreEm}
                                            value={item.soLuongTreEm || 0}
                                            onDec={() => handleAdjust(item, 'soLuongTreEm', -1)}
                                            onInc={() => handleAdjust(item, 'soLuongTreEm', 1)}
                                        />
                                        <QtyBox
                                            label="Em bé"
                                            unitPrice={item.giaEmBe}
                                            value={item.soLuongEmBe || 0}
                                            onDec={() => handleAdjust(item, 'soLuongEmBe', -1)}
                                            onInc={() => handleAdjust(item, 'soLuongEmBe', 1)}
                                        />
                                    </div>
                                </div>

                                <div
                                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div style={{ fontSize: 17, fontWeight: 700, color: '#1d4ed8' }}>
                                        {formatVND(item.tongTien)}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(item)}
                                        aria-label="Xóa khỏi giỏ"
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: 8,
                                            border: '1px solid #fecaca',
                                            background: '#fef2f2',
                                            color: '#dc2626',
                                            cursor: 'pointer',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 6,
                                            fontSize: 13,
                                            fontWeight: 600,
                                        }}
                                    >
                                        <Trash2 size={15} />
                                        <span>Xóa</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    <div
                        style={{
                            marginTop: 6,
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: 12,
                            padding: '16px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 14,
                        }}
                    >
                        <div>
                            <div style={{ fontSize: 13, color: '#64748b' }}>
                                Tour đang chọn: <strong style={{ color: '#0f172a' }}>{selectedItem?.tenTour || '—'}</strong>
                            </div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                                {formatVND(tongTienChon)}
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={!selectedItem}
                            onClick={() => {
                                if (!selectedItem) return;
                                if (!user) {
                                    setHienYeuCauDangNhap(true);
                                    return;
                                }
                                navigate(
                                    `/booking/${selectedItem.maTour}?maLichKH=${selectedItem.maLichKhoiHanh}&adults=${selectedItem.soLuongNguoiLon || 1}&children=${selectedItem.soLuongTreEm || 0}&babies=${selectedItem.soLuongEmBe || 0}`
                                );
                            }}
                            style={{
                                padding: '12px 22px',
                                borderRadius: 10,
                                border: 'none',
                                background: selectedItem ? '#0f172a' : '#94a3b8',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: 15,
                                cursor: selectedItem ? 'pointer' : 'not-allowed',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            <span>Đặt tour đã chọn</span>
                            <ArrowRight size={17} />
                        </button>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                variant="danger"
                title="Xóa khỏi giỏ hàng"
                message={deleteTarget ? `Bỏ tour "${deleteTarget.tenTour}" khỏi giỏ hàng?` : ''}
                confirmText="Xóa"
                loading={deleteMut.isPending}
                onConfirm={async () => {
                    if (!deleteTarget) return;
                    await deleteMut.mutateAsync(deleteTarget.maLichKhoiHanh);
                    setDeleteTarget(null);
                }}
                onCancel={() => setDeleteTarget(null)}
            />

            <ConfirmModal
                open={confirmClear}
                variant="danger"
                title="Xóa toàn bộ giỏ hàng"
                message="Bạn có chắc muốn xóa tất cả tour trong giỏ hàng?"
                confirmText="Xóa hết"
                loading={clearMut.isPending}
                onConfirm={async () => {
                    await clearMut.mutateAsync();
                    setConfirmClear(false);
                }}
                onCancel={() => setConfirmClear(false)}
            />

            <ConfirmModal
                open={hienYeuCauDangNhap}
                variant="warning"
                title="Yêu cầu đăng nhập"
                message="Vui lòng đăng nhập để đặt tour. Các tour trong giỏ hàng của bạn vẫn sẽ được giữ nguyên."
                confirmText="Đăng nhập"
                cancelText="Để sau"
                onConfirm={() => {
                    setHienYeuCauDangNhap(false);
                    const urlDat = selectedItem
                        ? `/booking/${selectedItem.maTour}?maLichKH=${selectedItem.maLichKhoiHanh}&adults=${selectedItem.soLuongNguoiLon || 1}&children=${selectedItem.soLuongTreEm || 0}&babies=${selectedItem.soLuongEmBe || 0}`
                        : null;
                    window.dispatchEvent(
                        new CustomEvent('open-auth-modal', {
                            detail: { tab: 'login', redirectTo: urlDat },
                        })
                    );
                }}
                onCancel={() => setHienYeuCauDangNhap(false)}
            />
        </div>
    );
}

function QtyBox({ label, unitPrice, value, onDec, onInc }) {
    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 13,
            }}
        >
            <div>
                <div style={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.2 }}>{label}</div>
                <div style={{ color: '#64748b', fontSize: 11.5 }}>{formatVND(unitPrice)}/khách</div>
            </div>
            <button
                type="button"
                onClick={onDec}
                style={{
                    width: 24,
                    height: 24,
                    borderRadius: 5,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Minus size={13} />
            </button>
            <strong style={{ minWidth: 18, textAlign: 'center' }}>{value}</strong>
            <button
                type="button"
                onClick={onInc}
                style={{
                    width: 24,
                    height: 24,
                    borderRadius: 5,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Plus size={13} />
            </button>
        </div>
    );
}
