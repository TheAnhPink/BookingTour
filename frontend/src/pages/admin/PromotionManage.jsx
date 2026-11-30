import { useState } from 'react';
import { Plus, X, Power, Trash2 } from 'lucide-react';
import {
    useAdminPromotions,
    useCreateAdminPromotion,
    useUpdateAdminPromotion,
    useToggleAdminPromotionStatus,
    useDeleteAdminPromotion,
    parseAdminPromotionError,
} from '../../hooks/useAdminPromotions';
import ConfirmModal from '../../components/common/ConfirmModal';
import './tourManage.css';

const EMPTY_FORM = {
    tenChuongTrinh: '',
    moTa: '',
    loaiGiamGia: 'PHAN_TRAM',
    giaTriGiam: '',
    giamToiDa: '',
    ngayBatDau: '',
    ngayKetThuc: '',
    soLuongToiDa: '',
    trangThai: true,
};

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

const toDateTimeLocalValue = (value) => {
    if (!value) return '';
    return String(value).slice(0, 16);
};

const toNumberOrNull = (val) => {
    if (val === '' || val === null || val === undefined) return null;
    const n = Number(val);
    return Number.isNaN(n) ? null : n;
};

const toLocalDateTimeOrNull = (val) => {
    if (!val || !String(val).trim()) return null;
    return val.length === 16 ? `${val}:00` : val;
};

export default function PromotionManage() {
    const [searchInput, setSearchInput] = useState('');
    const [tuKhoa, setTuKhoa] = useState('');
    const [loaiGiamGia, setLoaiGiamGia] = useState('');
    const [trangThai, setTrangThai] = useState('');
    const [page, setPage] = useState(0);

    const [pageNotice, setPageNotice] = useState(null);
    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState('');

    const [confirmState, setConfirmState] = useState(null);

    const { data, isLoading, isError, error: fetchError, refetch } = useAdminPromotions({
        tuKhoa,
        loaiGiamGia,
        trangThai,
        trang: page,
        size: 10,
    });

    const createMut = useCreateAdminPromotion();
    const updateMut = useUpdateAdminPromotion();
    const toggleMut = useToggleAdminPromotionStatus();
    const deleteMut = useDeleteAdminPromotion();

    const promotions = data?.content || [];
    const totalPages = data?.totalPages || 0;
    const hasFilter = Boolean(searchInput.trim() || tuKhoa || loaiGiamGia || trangThai !== '');
    const isSaving = createMut.isPending || updateMut.isPending;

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
        setLoaiGiamGia('');
        setTrangThai('');
        setPage(0);
    };

    const openCreateModal = () => {
        setEditingItem(null);
        setForm(EMPTY_FORM);
        setFieldErrors({});
        setGeneralError('');
        setFormModalOpen(true);
    };

    const openEditModal = (km) => {
        setEditingItem(km);
        setForm({
            tenChuongTrinh: km.tenChuongTrinh || '',
            moTa: km.moTa || '',
            loaiGiamGia: km.loaiGiamGia || 'PHAN_TRAM',
            giaTriGiam: km.giaTriGiam ?? '',
            giamToiDa: km.giamToiDa ?? '',
            ngayBatDau: toDateTimeLocalValue(km.ngayBatDau),
            ngayKetThuc: toDateTimeLocalValue(km.ngayKetThuc),
            soLuongToiDa: km.soLuongToiDa ?? '',
            trangThai: Boolean(km.trangThai),
        });
        setFieldErrors({});
        setGeneralError('');
        setFormModalOpen(true);
    };

    const handleChange = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        setGeneralError('');
        setFieldErrors({});

        const payload = {
            tenChuongTrinh: form.tenChuongTrinh.trim(),
            moTa: form.moTa.trim(),
            loaiGiamGia: form.loaiGiamGia,
            giaTriGiam: toNumberOrNull(form.giaTriGiam),
            giamToiDa: form.loaiGiamGia === 'PHAN_TRAM' ? toNumberOrNull(form.giamToiDa) : null,
            ngayBatDau: toLocalDateTimeOrNull(form.ngayBatDau),
            ngayKetThuc: toLocalDateTimeOrNull(form.ngayKetThuc),
            soLuongToiDa: toNumberOrNull(form.soLuongToiDa),
            trangThai: Boolean(form.trangThai),
        };

        try {
            if (editingItem) {
                await updateMut.mutateAsync({ maKhuyenMai: editingItem.maKhuyenMai, payload });
                showNotice('success', `Đã cập nhật khuyến mãi #${editingItem.maKhuyenMai}.`);
            } else {
                await createMut.mutateAsync(payload);
                showNotice('success', 'Đã thêm chương trình khuyến mãi mới.');
            }
            setFormModalOpen(false);
        } catch (err) {
            const parsed = parseAdminPromotionError(err, 'Không thể lưu khuyến mãi.');
            setFieldErrors(parsed.fieldErrors);
            setGeneralError(parsed.message);
        }
    };

    const handleConfirmAction = async () => {
        if (!confirmState) return;
        const { type, item } = confirmState;
        try {
            if (type === 'toggle') {
                const updated = await toggleMut.mutateAsync(item.maKhuyenMai);
                showNotice(
                    'success',
                    updated.trangThai
                        ? `Đã bật khuyến mãi "${item.tenChuongTrinh}".`
                        : `Đã tạm tắt khuyến mãi "${item.tenChuongTrinh}".`
                );
            } else if (type === 'delete') {
                await deleteMut.mutateAsync(item.maKhuyenMai);
                showNotice('success', `Đã xóa khuyến mãi "${item.tenChuongTrinh}".`);
            }
            setConfirmState(null);
        } catch (err) {
            const parsed = parseAdminPromotionError(err, 'Thao tác thất bại.');
            showNotice('error', parsed.message);
            setConfirmState(null);
        }
    };

    const fetchErrorMsg = isError
        ? parseAdminPromotionError(fetchError, 'Không thể tải danh sách khuyến mãi.').message
        : null;

    return (
        <div className="tm-page">
            <div className="tm-header">
                <h2 className="tm-title">Quản lý Khuyến mãi</h2>
                <button type="button" onClick={openCreateModal} className="tm-btn-primary">
                    <Plus size={16} strokeWidth={2.2} />
                    <span>Thêm khuyến mãi</span>
                </button>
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
                    placeholder="Tìm theo mã, tên chương trình hoặc mô tả..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="tm-filter-input"
                    style={{ width: 310 }}
                />

                <select
                    value={loaiGiamGia}
                    onChange={(e) => {
                        setLoaiGiamGia(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả loại giảm --</option>
                    <option value="PHAN_TRAM">Giảm theo phần trăm</option>
                    <option value="SO_TIEN_CO_DINH">Giảm số tiền cố định</option>
                </select>

                <select
                    value={trangThai}
                    onChange={(e) => {
                        setTrangThai(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả trạng thái --</option>
                    <option value="true">Đang bật</option>
                    <option value="false">Đã tắt</option>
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

            {/* Bảng danh sách khuyến mãi */}
            <div className="tm-table-card">
                {isLoading ? (
                    <div className="tm-state-cell">Đang tải danh sách khuyến mãi...</div>
                ) : (
                    <table className="tm-table om-table">
                        <thead>
                            <tr>
                                <th className="om-col-id">Mã</th>
                                <th className="om-col-tour">Chương trình</th>
                                <th className="om-col-total">Mức giảm</th>
                                <th className="om-col-customer">Thời gian áp dụng</th>
                                <th className="om-col-guests">Lượt dùng</th>
                                <th className="om-col-status">Trạng thái</th>
                                <th className="om-col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {promotions.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="tm-state-cell">
                                        {hasFilter
                                            ? 'Không tìm thấy khuyến mãi phù hợp với bộ lọc.'
                                            : 'Hiện chưa có chương trình khuyến mãi nào.'}
                                    </td>
                                </tr>
                            ) : (
                                promotions.map((km) => (
                                    <tr key={km.maKhuyenMai}>
                                        <td className="om-col-id">
                                            <span className="tm-col-id">#{km.maKhuyenMai}</span>
                                        </td>
                                        <td className="om-col-tour">
                                            <div className="tm-tour-name">{km.tenChuongTrinh}</div>
                                            {km.moTa && (
                                                <div className="tm-tour-dest om-ellipsis" title={km.moTa}>
                                                    {km.moTa}
                                                </div>
                                            )}
                                        </td>
                                        <td className="om-col-total">
                                            <div className="tm-price-row--adult">
                                                {km.loaiGiamGia === 'PHAN_TRAM'
                                                    ? `Giảm ${Number(km.giaTriGiam)}%`
                                                    : `Giảm ${formatCurrency(km.giaTriGiam)}`}
                                            </div>
                                            {km.loaiGiamGia === 'PHAN_TRAM' && km.giamToiDa != null && (
                                                <div className="tm-tour-dest" style={{ marginTop: 2 }}>
                                                    Tối đa: {formatCurrency(km.giamToiDa)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="om-col-customer">
                                            <div style={{ fontSize: 13, color: '#334155' }}>
                                                Từ: {formatDateOnly(km.ngayBatDau)}
                                            </div>
                                            <div className="tm-tour-dest" style={{ marginTop: 2 }}>
                                                Đến: {formatDateOnly(km.ngayKetThuc)}
                                            </div>
                                        </td>
                                        <td className="om-col-guests">
                                            <strong>{km.soLuongDaDung}</strong> / {km.soLuongToiDa}
                                        </td>
                                        <td className="om-col-status">
                                            <div className="om-status-stack">
                                                <span
                                                    className={`tm-badge ${
                                                        km.trangThai ? 'tm-badge--active' : 'tm-badge--paused'
                                                    }`}
                                                >
                                                    {km.trangThai ? 'Đang bật' : 'Đã tắt'}
                                                </span>
                                                {km.trangThai && !km.dangHieuLuc && (
                                                    <span className="tm-badge tm-badge--warn">Ngoài hạn / Hết lượt</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="om-col-actions">
                                            <div className="tm-actions-grid" style={{ width: 152 }}>
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--edit"
                                                    onClick={() => openEditModal(km)}
                                                >
                                                    Sửa
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`tm-action-btn ${
                                                        km.trangThai
                                                            ? 'tm-action-btn--itinerary'
                                                            : 'tm-action-btn--departure'
                                                    }`}
                                                    onClick={() => setConfirmState({ type: 'toggle', item: km })}
                                                >
                                                    {km.trangThai ? 'Tắt' : 'Bật'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--delete"
                                                    style={{ gridColumn: '1 / -1' }}
                                                    onClick={() => setConfirmState({ type: 'delete', item: km })}
                                                >
                                                    Xóa
                                                </button>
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

            {/* Modal thêm hoặc sửa khuyến mãi */}
            {formModalOpen && (
                <div className="om-backdrop" onClick={() => setFormModalOpen(false)}>
                    <div className="om-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
                        <div className="om-modal-header">
                            <h3 className="om-modal-title">
                                {editingItem
                                    ? `Cập nhật khuyến mãi #${editingItem.maKhuyenMai}`
                                    : 'Thêm chương trình khuyến mãi'}
                            </h3>
                            <button
                                type="button"
                                className="om-close-btn"
                                onClick={() => setFormModalOpen(false)}
                                aria-label="Đóng"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitForm} noValidate>
                            <div className="om-modal-body">
                                {generalError && (
                                    <div className="tm-notice tm-notice--error">{generalError}</div>
                                )}

                                <div className="om-form-grid" style={{ marginTop: 0 }}>
                                    <div className="om-field om-field--full">
                                        <label className="om-label">Tên chương trình *</label>
                                        <input
                                            type="text"
                                            className={`om-input ${fieldErrors.tenChuongTrinh ? 'om-input--error' : ''}`}
                                            placeholder="VD: Ưu đãi du lịch hè 2026"
                                            value={form.tenChuongTrinh}
                                            onChange={(e) => handleChange('tenChuongTrinh', e.target.value)}
                                        />
                                        {fieldErrors.tenChuongTrinh && (
                                            <span className="om-field-error">{fieldErrors.tenChuongTrinh}</span>
                                        )}
                                    </div>

                                    <div className="om-field">
                                        <label className="om-label">Loại giảm giá *</label>
                                        <select
                                            className={`om-input ${fieldErrors.loaiGiamGia ? 'om-input--error' : ''}`}
                                            value={form.loaiGiamGia}
                                            onChange={(e) => handleChange('loaiGiamGia', e.target.value)}
                                        >
                                            <option value="PHAN_TRAM">Phần trăm (%)</option>
                                            <option value="SO_TIEN_CO_DINH">Số tiền cố định (VNĐ)</option>
                                        </select>
                                        {fieldErrors.loaiGiamGia && (
                                            <span className="om-field-error">{fieldErrors.loaiGiamGia}</span>
                                        )}
                                    </div>

                                    <div className="om-field">
                                        <label className="om-label">
                                            {form.loaiGiamGia === 'PHAN_TRAM'
                                                ? 'Giá trị giảm (%) *'
                                                : 'Số tiền giảm (VNĐ) *'}
                                        </label>
                                        <input
                                            type="number"
                                            className={`om-input ${fieldErrors.giaTriGiam ? 'om-input--error' : ''}`}
                                            placeholder={form.loaiGiamGia === 'PHAN_TRAM' ? 'VD: 15' : 'VD: 500000'}
                                            value={form.giaTriGiam}
                                            onChange={(e) => handleChange('giaTriGiam', e.target.value)}
                                        />
                                        {fieldErrors.giaTriGiam && (
                                            <span className="om-field-error">{fieldErrors.giaTriGiam}</span>
                                        )}
                                    </div>

                                    {form.loaiGiamGia === 'PHAN_TRAM' && (
                                        <div className="om-field">
                                            <label className="om-label">Giảm tối đa (VNĐ)</label>
                                            <input
                                                type="number"
                                                className={`om-input ${fieldErrors.giamToiDa ? 'om-input--error' : ''}`}
                                                placeholder="VD: 1000000 (để trống nếu không giới hạn)"
                                                value={form.giamToiDa}
                                                onChange={(e) => handleChange('giamToiDa', e.target.value)}
                                            />
                                            {fieldErrors.giamToiDa && (
                                                <span className="om-field-error">{fieldErrors.giamToiDa}</span>
                                            )}
                                        </div>
                                    )}

                                    <div className="om-field">
                                        <label className="om-label">Số lượng tối đa *</label>
                                        <input
                                            type="number"
                                            className={`om-input ${fieldErrors.soLuongToiDa ? 'om-input--error' : ''}`}
                                            placeholder="VD: 100"
                                            value={form.soLuongToiDa}
                                            onChange={(e) => handleChange('soLuongToiDa', e.target.value)}
                                        />
                                        {fieldErrors.soLuongToiDa && (
                                            <span className="om-field-error">{fieldErrors.soLuongToiDa}</span>
                                        )}
                                    </div>

                                    <div className="om-field">
                                        <label className="om-label">Ngày bắt đầu *</label>
                                        <input
                                            type="datetime-local"
                                            className={`om-input ${fieldErrors.ngayBatDau ? 'om-input--error' : ''}`}
                                            value={form.ngayBatDau}
                                            onChange={(e) => handleChange('ngayBatDau', e.target.value)}
                                        />
                                        {fieldErrors.ngayBatDau && (
                                            <span className="om-field-error">{fieldErrors.ngayBatDau}</span>
                                        )}
                                    </div>

                                    <div className="om-field">
                                        <label className="om-label">Ngày kết thúc *</label>
                                        <input
                                            type="datetime-local"
                                            className={`om-input ${fieldErrors.ngayKetThuc ? 'om-input--error' : ''}`}
                                            value={form.ngayKetThuc}
                                            onChange={(e) => handleChange('ngayKetThuc', e.target.value)}
                                        />
                                        {fieldErrors.ngayKetThuc && (
                                            <span className="om-field-error">{fieldErrors.ngayKetThuc}</span>
                                        )}
                                    </div>

                                    <div className="om-field om-field--full">
                                        <label className="om-label">Mô tả chương trình</label>
                                        <textarea
                                            rows={3}
                                            className={`om-textarea ${fieldErrors.moTa ? 'om-input--error' : ''}`}
                                            placeholder="Nhập điều kiện hoặc nội dung ưu đãi..."
                                            value={form.moTa}
                                            onChange={(e) => handleChange('moTa', e.target.value)}
                                        />
                                        {fieldErrors.moTa && (
                                            <span className="om-field-error">{fieldErrors.moTa}</span>
                                        )}
                                    </div>

                                    <div className="om-field om-field--full">
                                        <label className="om-checkbox-row">
                                            <input
                                                type="checkbox"
                                                checked={form.trangThai}
                                                onChange={(e) => handleChange('trangThai', e.target.checked)}
                                            />
                                            <span>Kích hoạt áp dụng khuyến mãi ngay</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="om-modal-footer">
                                <button
                                    type="button"
                                    className="tm-action-btn tm-action-btn--itinerary"
                                    style={{ height: 40, padding: '0 16px', fontSize: 14 }}
                                    onClick={() => setFormModalOpen(false)}
                                    disabled={isSaving}
                                >
                                    Hủy
                                </button>
                                <button type="submit" className="tm-btn-primary" disabled={isSaving}>
                                    {isSaving
                                        ? 'Đang lưu...'
                                        : editingItem
                                        ? 'Lưu thay đổi'
                                        : 'Thêm khuyến mãi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(confirmState)}
                variant={
                    confirmState?.type === 'delete'
                        ? 'danger'
                        : confirmState?.item?.trangThai
                        ? 'warning'
                        : 'success'
                }
                icon={
                    confirmState?.type === 'delete' ? (
                        <Trash2 size={22} strokeWidth={2} />
                    ) : (
                        <Power size={22} strokeWidth={2} />
                    )
                }
                title={
                    confirmState?.type === 'delete'
                        ? 'Xóa khuyến mãi'
                        : confirmState?.item?.trangThai
                        ? 'Tạm tắt khuyến mãi'
                        : 'Bật lại khuyến mãi'
                }
                message={
                    confirmState?.type === 'delete'
                        ? `Bạn có chắc muốn xóa chương trình "${confirmState?.item?.tenChuongTrinh}"?`
                        : confirmState?.item?.trangThai
                        ? `Tạm tắt chương trình "${confirmState?.item?.tenChuongTrinh}"? Khách hàng sẽ không thể áp dụng ưu đãi này.`
                        : `Bật lại chương trình "${confirmState?.item?.tenChuongTrinh}" để áp dụng cho đơn đặt tour?`
                }
                detail={
                    confirmState?.type === 'delete'
                        ? 'Lưu ý: Khuyến mãi đã từng áp dụng cho đơn hàng sẽ không thể xóa.'
                        : undefined
                }
                confirmText={
                    confirmState?.type === 'delete'
                        ? 'Xóa khuyến mãi'
                        : confirmState?.item?.trangThai
                        ? 'Tạm tắt'
                        : 'Bật lại'
                }
                cancelText="Đóng"
                loading={toggleMut.isPending || deleteMut.isPending}
                onConfirm={handleConfirmAction}
                onCancel={() => setConfirmState(null)}
            />
        </div>
    );
}
