import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Building2, X, ChevronDown, ChevronUp, Check } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import './tourManage.css';
import {
    parseApiError,
    useAdminKhachSans,
    useAdminLichKhoiHanhs,
    useAdminLichTrinhs,
    useAdminLoaiTours,
    useAdminTours,
    useDeleteAdminTour,
    useDeleteLichKhoiHanh,
    useDeleteLichTrinh,
    useDeleteUploadedImage,
    useSaveAdminTour,
    useSaveLichKhoiHanh,
    useSaveLichTrinh,
    useUploadImage,
} from '../../hooks/useAdminTours';

const EMPTY_FORM = {
    tenTour: '',
    diemDen: '',
    moTa: '',
    thoiLuong: '',
    phuongTien: '',
    tieuChuanLuuTru: '',
    giaNguoiLon: '',
    giaTreEm: '',
    giaEmBe: '',
    phongCach: '',
    mucDoVanDong: 3,
    hinhAnhChinh: '',
    trangThai: 'HOAT_DONG',
    maLoaiTour: '',
};

const formatVND = (n) =>
    n == null ? '—' : new Intl.NumberFormat('vi-VN').format(Number(n)) + ' đ';

// Chuyển chuỗi rỗng thành null để Backend @NotNull bắt lỗi đúng (tránh Number('') thành 0)
const toNumberOrNull = (val) =>
    val === '' || val === null || val === undefined ? null : Number(val);

const toDateTimeOrNull = (val) => {
    if (!val || !val.trim()) return null;
    return val.length === 16 ? `${val}:00` : val;
};

export default function TourManage() {
    // Bộ lọc & phân trang
    const [tenTim, setTenTim] = useState('');
    const [maLoaiTim, setMaLoaiTim] = useState('');
    const [trangThaiTim, setTrangThaiTim] = useState('');
    const [page, setPage] = useState(0);

    // TanStack Query: Danh sách Tour & Loại Tour
    const queryParams = {
        tenTim: tenTim.trim() || undefined,
        maLoaiTim: maLoaiTim || undefined,
        trangThai: trangThaiTim || undefined,
        trang: page,
        size: 8,
    };
    const {
        data: tourPage,
        isLoading,
        isError,
        error: fetchError,
        refetch,
    } = useAdminTours(queryParams);
    const { data: loaiTours = [] } = useAdminLoaiTours();

    const saveTourMutation = useSaveAdminTour();
    const deleteTourMutation = useDeleteAdminTour();

    const tours = tourPage?.content || [];
    const totalPages = tourPage?.totalPages || 0;

    // Modal 3 Tab
    const [modalOpen, setModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('info');
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    // Thông báo & Lỗi
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState('');
    const [modalSuccess, setModalSuccess] = useState('');
    const [pageNotice, setPageNotice] = useState(null);
    const [deletingTour, setDeletingTour] = useState(null);

    const openCreateModal = () => {
        setEditingId(null);
        setActiveTab('info');
        setForm({
            ...EMPTY_FORM,
            maLoaiTour: loaiTours[0]?.maLoai ?? '',
        });
        setFieldErrors({});
        setGeneralError('');
        setModalSuccess('');
        setModalOpen(true);
    };

    const openEditModal = (tour, initialTab = 'info') => {
        setEditingId(tour.maTour);
        setActiveTab(initialTab);
        setForm({
            tenTour: tour.tenTour || '',
            diemDen: tour.diemDen || '',
            moTa: tour.moTa || '',
            thoiLuong: tour.thoiLuong || '',
            phuongTien: tour.phuongTien || '',
            tieuChuanLuuTru: tour.tieuChuanLuuTru || '',
            giaNguoiLon: tour.giaNguoiLon ?? '',
            giaTreEm: tour.giaTreEm ?? '',
            giaEmBe: tour.giaEmBe ?? '',
            phongCach: tour.phongCach || '',
            mucDoVanDong: tour.mucDoVanDong ?? 3,
            hinhAnhChinh: tour.hinhAnhChinh || '',
            trangThai: tour.trangThai || 'HOAT_DONG',
            maLoaiTour: tour.maLoaiTour ?? '',
        });
        setFieldErrors({});
        setGeneralError('');
        setModalSuccess('');
        setModalOpen(true);
    };

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const handleAutoCalcPrices = () => {
        const adult = Number(form.giaNguoiLon);
        if (!adult || adult <= 0) return;
        setForm((prev) => ({
            ...prev,
            giaTreEm: Math.round(adult * 0.75),
            giaEmBe: Math.round(adult * 0.25),
        }));
    };

    const handleSubmitTour = async (e) => {
        e.preventDefault();
        if (saveTourMutation.isPending) return;

        // Gửi thẳng lên Backend để @Valid kiểm tra và trả đúng thông báo lỗi từ annotation
        const payload = {
            ...form,
            giaNguoiLon: toNumberOrNull(form.giaNguoiLon),
            giaTreEm: toNumberOrNull(form.giaTreEm),
            giaEmBe: toNumberOrNull(form.giaEmBe),
            mucDoVanDong: toNumberOrNull(form.mucDoVanDong),
            maLoaiTour: toNumberOrNull(form.maLoaiTour),
        };

        setGeneralError('');
        setModalSuccess('');
        setFieldErrors({});

        try {
            const saved = await saveTourMutation.mutateAsync({ maTour: editingId, payload });
            if (editingId) {
                setPageNotice({ type: 'success', text: `Đã cập nhật tour #${editingId} thành công.` });
                setModalOpen(false);
            } else {
                // Sau khi tạo mới xong, giữ modal mở và gán editingId để Admin thêm tiếp Lịch trình / Lịch khởi hành
                setEditingId(saved.maTour);
                setModalSuccess(`Đã tạo tour #${saved.maTour} thành công! Bạn có thể chuyển sang Tab 2 & 3 để thêm Lịch trình và Lịch khởi hành.`);
                setPageNotice({ type: 'success', text: `Đã thêm tour mới #${saved.maTour} thành công.` });
            }
        } catch (err) {
            const parsed = parseApiError(err, 'Lưu tour thất bại.');
            setFieldErrors(parsed.fieldErrors);
            setGeneralError(parsed.message);
        }
    };

    const handleDeleteTour = (tour) => {
        setDeletingTour(tour);
    };

    const confirmDeleteTour = async () => {
        if (!deletingTour) return;
        try {
            await deleteTourMutation.mutateAsync(deletingTour.maTour);
            setPageNotice({ type: 'success', text: `Đã xóa tour #${deletingTour.maTour}.` });
            setDeletingTour(null);
        } catch (err) {
            const parsed = parseApiError(err, 'Không thể xóa tour này.');
            setPageNotice({ type: 'error', text: parsed.message });
            setDeletingTour(null);
        }
    };

    const fetchErrorMsg = isError
        ? parseApiError(fetchError, 'Không thể tải danh sách tour.').message
        : null;

    return (
        <div className="tm-page">
            <div className="tm-header">
                <h2 className="tm-title">Quản lý Tour</h2>
                <button type="button" onClick={openCreateModal} className="tm-btn-primary">
                    + Thêm Tour mới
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

            {/* Thanh lọc */}
            <div className="tm-filters">
                <input
                    type="text"
                    placeholder="Tìm tên tour, điểm đến..."
                    value={tenTim}
                    onChange={(e) => {
                        setTenTim(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-input"
                />
                <select
                    value={maLoaiTim}
                    onChange={(e) => {
                        setMaLoaiTim(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả loại tour --</option>
                    {loaiTours.map((lt) => (
                        <option key={lt.maLoai} value={lt.maLoai}>
                            {lt.tenLoai}
                        </option>
                    ))}
                </select>
                <select
                    value={trangThaiTim}
                    onChange={(e) => {
                        setTrangThaiTim(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả trạng thái --</option>
                    <option value="HOAT_DONG">Hoạt động</option>
                    <option value="TAM_NGUNG">Tạm ngưng</option>
                </select>
            </div>

            {/* Bảng danh sách */}
            <div className="tm-table-card">
                {isLoading ? (
                    <div className="tm-state-cell">Đang tải danh sách tour...</div>
                ) : (
                    <table className="tm-table">
                        <thead>
                            <tr>
                                <th className="tm-col-id">Mã</th>
                                <th className="tm-col-img">Ảnh</th>
                                <th className="tm-col-name">Tên Tour</th>
                                <th className="tm-col-nowrap">Loại</th>
                                <th className="tm-col-nowrap">Thời lượng</th>
                                <th className="tm-col-price">Giá (NL / TE / EB)</th>
                                <th className="tm-col-status">Trạng thái</th>
                                <th className="tm-col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tours.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="tm-state-cell">
                                        Không có tour nào.
                                    </td>
                                </tr>
                            ) : (
                                tours.map((t) => (
                                    <tr key={t.maTour}>
                                        <td className="tm-col-id">#{t.maTour}</td>
                                        <td className="tm-col-img">
                                            <img
                                                src={t.hinhAnhChinh}
                                                alt={t.tenTour}
                                                className="tm-thumb"
                                            />
                                        </td>
                                        <td className="tm-col-name">
                                            <div className="tm-tour-name">{t.tenTour}</div>
                                            <div className="tm-tour-dest" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                                <MapPin size={13} /> {t.diemDen}
                                            </div>
                                        </td>
                                        <td className="tm-col-nowrap">{t.tenLoaiTour}</td>
                                        <td className="tm-col-nowrap">{t.thoiLuong}</td>
                                        <td className="tm-col-price">
                                            <div className="tm-price-list">
                                                <div className="tm-price-row tm-price-row--adult">
                                                    <span className="tm-price-label">NL:</span>
                                                    <span>{formatVND(t.giaNguoiLon)}</span>
                                                </div>
                                                <div className="tm-price-row tm-price-row--sub">
                                                    <span className="tm-price-label">TE:</span>
                                                    <span>{formatVND(t.giaTreEm)}</span>
                                                </div>
                                                <div className="tm-price-row tm-price-row--sub">
                                                    <span className="tm-price-label">EB:</span>
                                                    <span>{formatVND(t.giaEmBe)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="tm-col-status">
                                            <span
                                                className={`tm-badge ${
                                                    t.trangThai === 'HOAT_DONG'
                                                        ? 'tm-badge--active'
                                                        : 'tm-badge--paused'
                                                }`}
                                            >
                                                {t.tenTrangThai || t.trangThai}
                                            </span>
                                        </td>
                                        <td className="tm-col-actions">
                                            <div className="tm-actions-grid">
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--edit"
                                                    onClick={() => openEditModal(t, 'info')}
                                                >
                                                    Sửa
                                                </button>
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--itinerary"
                                                    onClick={() => openEditModal(t, 'itinerary')}
                                                >
                                                    Lịch trình
                                                </button>
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--departure"
                                                    onClick={() => openEditModal(t, 'departures')}
                                                >
                                                    Lịch KH
                                                </button>
                                                <button
                                                    type="button"
                                                    className="tm-action-btn tm-action-btn--delete"
                                                    onClick={() => handleDeleteTour(t)}
                                                    disabled={deleteTourMutation.isPending}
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

            {/* Phân trang */}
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

            {/* Modal 3 Tab */}
            {modalOpen && (
                <div style={backdropStyle} onClick={() => setModalOpen(false)}>
                    <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <h3 style={{ margin: 0 }}>
                                {editingId ? `Quản lý Tour #${editingId}` : 'Thêm Tour mới'}
                            </h3>
                            <button type="button" className="om-close-btn" onClick={() => setModalOpen(false)} aria-label="Đóng">
                                <X size={16} />
                            </button>
                        </div>

                        {/* Thanh chuyển 3 Tab */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 16, borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
                            <button
                                type="button"
                                onClick={() => setActiveTab('info')}
                                style={tabBtnStyle(activeTab === 'info', false)}
                            >
                                1. Thông tin chung
                            </button>
                            <button
                                type="button"
                                disabled={!editingId}
                                onClick={() => setActiveTab('itinerary')}
                                style={tabBtnStyle(activeTab === 'itinerary', !editingId)}
                            >
                                2. Lịch trình {!editingId && '(Lưu tour trước)'}
                            </button>
                            <button
                                type="button"
                                disabled={!editingId}
                                onClick={() => setActiveTab('departures')}
                                style={tabBtnStyle(activeTab === 'departures', !editingId)}
                            >
                                3. Lịch khởi hành {!editingId && '(Lưu tour trước)'}
                            </button>
                        </div>

                        {activeTab === 'info' && (
                            <>
                                {modalSuccess && (
                                    <div style={{ padding: 10, background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: 12 }}>
                                        {modalSuccess}
                                    </div>
                                )}
                                {generalError && (
                                    <div style={{ padding: 10, background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: 12 }}>
                                        {generalError}
                                    </div>
                                )}

                                <form onSubmit={handleSubmitTour} noValidate>
                                    <Field label="Tên Tour *" error={fieldErrors.tenTour}>
                                        <input
                                            style={inputStyle}
                                            value={form.tenTour}
                                            onChange={(e) => handleChange('tenTour', e.target.value)}
                                        />
                                    </Field>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        <Field label="Điểm đến *" error={fieldErrors.diemDen}>
                                            <input
                                                style={inputStyle}
                                                value={form.diemDen}
                                                onChange={(e) => handleChange('diemDen', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Loại Tour *" error={fieldErrors.maLoaiTour}>
                                            <select
                                                style={inputStyle}
                                                value={form.maLoaiTour}
                                                onChange={(e) => handleChange('maLoaiTour', e.target.value)}
                                            >
                                                <option value="">-- Chọn loại tour --</option>
                                                {loaiTours.map((lt) => (
                                                    <option key={lt.maLoai} value={lt.maLoai}>
                                                        {lt.tenLoai}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                        <Field label="Thời lượng *" error={fieldErrors.thoiLuong}>
                                            <input
                                                style={inputStyle}
                                                placeholder="VD: 5 ngày 4 đêm"
                                                value={form.thoiLuong}
                                                onChange={(e) => handleChange('thoiLuong', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Phương tiện *" error={fieldErrors.phuongTien}>
                                            <input
                                                style={inputStyle}
                                                placeholder="VD: Máy bay, Xe du lịch"
                                                value={form.phuongTien}
                                                onChange={(e) => handleChange('phuongTien', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Tiêu chuẩn lưu trú" error={fieldErrors.tieuChuanLuuTru}>
                                            <input
                                                style={inputStyle}
                                                placeholder="VD: Khách sạn 4 sao"
                                                value={form.tieuChuanLuuTru}
                                                onChange={(e) => handleChange('tieuChuanLuuTru', e.target.value)}
                                            />
                                        </Field>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                        <Field label="Giá Người lớn *" error={fieldErrors.giaNguoiLon}>
                                            <input
                                                type="number"
                                                style={inputStyle}
                                                value={form.giaNguoiLon}
                                                onChange={(e) => handleChange('giaNguoiLon', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Giá Trẻ em *" error={fieldErrors.giaTreEm}>
                                            <input
                                                type="number"
                                                style={inputStyle}
                                                value={form.giaTreEm}
                                                onChange={(e) => handleChange('giaTreEm', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Giá Em bé *" error={fieldErrors.giaEmBe}>
                                            <input
                                                type="number"
                                                style={inputStyle}
                                                value={form.giaEmBe}
                                                onChange={(e) => handleChange('giaEmBe', e.target.value)}
                                            />
                                        </Field>
                                    </div>

                                    <button type="button" onClick={handleAutoCalcPrices} style={{ marginBottom: 12, fontSize: 12 }}>
                                        Tự tính giá Trẻ em (75%) & Em bé (25%) từ giá Người lớn
                                    </button>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                        <Field label="Phong cách" error={fieldErrors.phongCach}>
                                            <input
                                                style={inputStyle}
                                                placeholder="VD: Khám phá"
                                                value={form.phongCach}
                                                onChange={(e) => handleChange('phongCach', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Mức độ vận động (1-5)" error={fieldErrors.mucDoVanDong}>
                                            <input
                                                type="number"
                                                min="1"
                                                max="5"
                                                style={inputStyle}
                                                value={form.mucDoVanDong}
                                                onChange={(e) => handleChange('mucDoVanDong', e.target.value)}
                                            />
                                        </Field>

                                        <Field label="Trạng thái *" error={fieldErrors.trangThai}>
                                            <select
                                                style={inputStyle}
                                                value={form.trangThai}
                                                onChange={(e) => handleChange('trangThai', e.target.value)}
                                            >
                                                <option value="HOAT_DONG">Hoạt động</option>
                                                <option value="TAM_NGUNG">Tạm ngưng</option>
                                            </select>
                                        </Field>
                                    </div>

                                    <Field label="Hình ảnh chính *" error={fieldErrors.hinhAnhChinh}>
                                        <ImageUploadBox
                                            value={form.hinhAnhChinh}
                                            onChange={(url) => handleChange('hinhAnhChinh', url)}
                                        />
                                    </Field>

                                    <Field label="Mô tả" error={fieldErrors.moTa}>
                                        <textarea
                                            rows={3}
                                            style={inputStyle}
                                            value={form.moTa}
                                            onChange={(e) => handleChange('moTa', e.target.value)}
                                        />
                                    </Field>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                                        <button type="button" onClick={() => setModalOpen(false)}>
                                            Đóng
                                        </button>
                                        <button type="submit" disabled={saveTourMutation.isPending} style={btnPrimary}>
                                            {saveTourMutation.isPending
                                                ? 'Đang lưu...'
                                                : editingId
                                                  ? 'Cập nhật Tour'
                                                  : 'Tạo Tour mới'}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}

                        {activeTab === 'itinerary' && editingId && <TourItineraryTab maTour={editingId} />}
                        {activeTab === 'departures' && editingId && <TourDepartureTab maTour={editingId} />}
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deletingTour)}
                variant="danger"
                title="Xác nhận xóa tour"
                message="Bạn có chắc chắn muốn xóa tour này cùng toàn bộ lịch trình và lịch khởi hành liên quan?"
                detail={deletingTour ? `#${deletingTour.maTour} — ${deletingTour.tenTour}` : ''}
                confirmText="Xác nhận xóa"
                loading={deleteTourMutation.isPending}
                onConfirm={confirmDeleteTour}
                onCancel={() => setDeletingTour(null)}
            />
        </div>
    );
}

// Tab lịch trình tour
function TourItineraryTab({ maTour }) {
    const { data: list = [], isLoading } = useAdminLichTrinhs(maTour);
    const saveMutation = useSaveLichTrinh(maTour);
    const deleteMutation = useDeleteLichTrinh(maTour);

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ ngayThu: 1, tieuDe: '', noiDung: '' });
    const [errors, setErrors] = useState({});
    const [generalErr, setGeneralErr] = useState('');
    const [deletingItem, setDeletingItem] = useState(null);

    const resetForm = (nextDay = list.length + 1) => {
        setEditingId(null);
        setForm({ ngayThu: nextDay, tieuDe: '', noiDung: '' });
        setErrors({});
        setGeneralErr('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setGeneralErr('');

        try {
            await saveMutation.mutateAsync({
                maLichTrinh: editingId,
                payload: {
                    ngayThu: toNumberOrNull(form.ngayThu),
                    tieuDe: form.tieuDe,
                    noiDung: form.noiDung,
                },
            });
            resetForm(editingId ? list.length + 1 : list.length + 2);
        } catch (err) {
            const parsed = parseApiError(err, 'Lỗi lưu lịch trình.');
            setErrors(parsed.fieldErrors);
            setGeneralErr(parsed.message);
        }
    };

    const confirmDelete = async () => {
        if (!deletingItem) return;
        try {
            await deleteMutation.mutateAsync(deletingItem.maLichTrinh);
            if (editingId === deletingItem.maLichTrinh) resetForm();
            setDeletingItem(null);
        } catch (err) {
            setGeneralErr(parseApiError(err, 'Không thể xóa lịch trình.').message);
            setDeletingItem(null);
        }
    };

    return (
        <div>
            {generalErr && (
                <div style={{ padding: 10, background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: 10 }}>
                    {generalErr}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10 }}>
                    <Field label="Ngày thứ *" error={errors.ngayThu}>
                        <input
                            type="number"
                            min="1"
                            style={inputStyle}
                            value={form.ngayThu}
                            onChange={(e) => setForm({ ...form, ngayThu: e.target.value })}
                        />
                    </Field>
                    <Field label="Tiêu đề *" error={errors.tieuDe}>
                        <input
                            style={inputStyle}
                            placeholder="VD: Khởi hành đi Đà Nẵng"
                            value={form.tieuDe}
                            onChange={(e) => setForm({ ...form, tieuDe: e.target.value })}
                        />
                    </Field>
                </div>

                <Field label="Nội dung *" error={errors.noiDung}>
                    <textarea
                        rows={2}
                        style={inputStyle}
                        value={form.noiDung}
                        onChange={(e) => setForm({ ...form, noiDung: e.target.value })}
                    />
                </Field>

                <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" disabled={saveMutation.isPending} style={btnPrimary}>
                        {saveMutation.isPending ? 'Đang lưu...' : editingId ? 'Cập nhật ngày' : '+ Thêm ngày'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => resetForm()}>
                            Hủy sửa
                        </button>
                    )}
                </div>
            </form>

            {isLoading ? (
                <p>Đang tải lịch trình...</p>
            ) : list.length === 0 ? (
                <p style={{ color: '#64748b' }}>Tour này chưa có lịch trình nào.</p>
            ) : (
                list.map((lt) => (
                    <div key={lt.maLichTrinh} style={{ border: '1px solid #e2e8f0', padding: 10, borderRadius: 6, marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>Ngày {lt.ngayThu}: {lt.tieuDe}</strong>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingId(lt.maLichTrinh);
                                        setForm({ ngayThu: lt.ngayThu, tieuDe: lt.tieuDe, noiDung: lt.noiDung });
                                        setErrors({});
                                        setGeneralErr('');
                                    }}
                                >
                                    Sửa
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeletingItem(lt)}
                                    disabled={deleteMutation.isPending}
                                    style={{ color: 'red' }}
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>
                        <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569', whiteSpace: 'pre-line' }}>
                            {lt.noiDung}
                        </p>
                    </div>
                ))
            )}

            <ConfirmModal
                open={Boolean(deletingItem)}
                variant="danger"
                title="Xác nhận xóa lịch trình"
                message="Bạn có chắc chắn muốn xóa ngày lịch trình này?"
                detail={deletingItem ? `Ngày ${deletingItem.ngayThu}: ${deletingItem.tieuDe}` : ''}
                confirmText="Xác nhận xóa"
                loading={deleteMutation.isPending}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />
        </div>
    );
}

// Tab lịch khởi hành và khách sạn
function TourDepartureTab({ maTour }) {
    const { data: list = [], isLoading } = useAdminLichKhoiHanhs(maTour);
    const { data: khachSans = [] } = useAdminKhachSans();
    const saveMutation = useSaveLichKhoiHanh(maTour);
    const deleteMutation = useDeleteLichKhoiHanh(maTour);

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        maKhachSan: '',
        ngayKhoiHanh: '',
        ngayKetThuc: '',
        soChoToiDa: 20,
        soChoConLai: 20,
        trangThai: 'DANG_MO_BAN',
    });
    const [ksText, setKsText] = useState('');
    const [moDanhSachKS, setMoDanhSachKS] = useState(false);
    const ksBoxRef = useRef(null);
    const [errors, setErrors] = useState({});
    const [generalErr, setGeneralErr] = useState('');
    const [deletingItem, setDeletingItem] = useState(null);

    const boDau = (s) =>
        String(s || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd');

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ksBoxRef.current && !ksBoxRef.current.contains(e.target)) {
                setMoDanhSachKS(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedKsObj = useMemo(
        () => khachSans.find((k) => String(k.maKhachSan) === String(form.maKhachSan)),
        [khachSans, form.maKhachSan]
    );

    const filteredKhachSans = useMemo(() => {
        const tuKhoa = ksText.trim();
        if (!tuKhoa || (selectedKsObj && tuKhoa === selectedKsObj.tenKhachSan)) {
            return khachSans;
        }
        const kw = boDau(tuKhoa);
        return khachSans.filter((ks) => {
            const ten = boDau(ks.tenKhachSan);
            const diaChi = boDau(ks.diaChi);
            return ten.includes(kw) || diaChi.includes(kw);
        });
    }, [khachSans, ksText, selectedKsObj]);

    const toInputDateTime = (iso) => (iso ? iso.slice(0, 16) : '');

    const resetForm = () => {
        setEditingId(null);
        setForm({
            maKhachSan: '',
            ngayKhoiHanh: '',
            ngayKetThuc: '',
            soChoToiDa: 20,
            soChoConLai: 20,
            trangThai: 'DANG_MO_BAN',
        });
        setKsText('');
        setMoDanhSachKS(false);
        setErrors({});
        setGeneralErr('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setGeneralErr('');

        let selectedKsId = form.maKhachSan;
        if (!selectedKsId && ksText.trim()) {
            const khop = khachSans.find((k) => boDau(k.tenKhachSan) === boDau(ksText.trim()));
            if (khop) selectedKsId = khop.maKhachSan;
        }
        if (!selectedKsId) {
            setErrors({ maKhachSan: 'Vui lòng chọn khách sạn trong danh sách.' });
            setMoDanhSachKS(true);
            return;
        }

        const payload = {
            maTour: toNumberOrNull(maTour),
            maKhachSan: toNumberOrNull(selectedKsId),
            ngayKhoiHanh: toDateTimeOrNull(form.ngayKhoiHanh),
            ngayKetThuc: toDateTimeOrNull(form.ngayKetThuc),
            soChoToiDa: toNumberOrNull(form.soChoToiDa),
            soChoConLai: toNumberOrNull(form.soChoConLai),
            trangThai: form.trangThai,
        };

        try {
            await saveMutation.mutateAsync({ maLichKhoiHanh: editingId, payload });
            resetForm();
        } catch (err) {
            const parsed = parseApiError(err, 'Lỗi lưu lịch khởi hành.');
            setErrors(parsed.fieldErrors);
            setGeneralErr(parsed.message);
        }
    };

    const confirmDelete = async () => {
        if (!deletingItem) return;
        try {
            await deleteMutation.mutateAsync(deletingItem.maLichKhoiHanh);
            if (editingId === deletingItem.maLichKhoiHanh) resetForm();
            setDeletingItem(null);
        } catch (err) {
            setGeneralErr(parseApiError(err, 'Không thể xóa lịch khởi hành.').message);
            setDeletingItem(null);
        }
    };

    return (
        <div>
            {generalErr && (
                <div style={{ padding: 10, background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: 10 }}>
                    {generalErr}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Field label="Ngày khởi hành *" error={errors.ngayKhoiHanh}>
                        <input
                            type="datetime-local"
                            style={inputStyle}
                            value={form.ngayKhoiHanh}
                            onChange={(e) => setForm({ ...form, ngayKhoiHanh: e.target.value })}
                        />
                    </Field>
                    <Field label="Ngày kết thúc *" error={errors.ngayKetThuc || errors.ngayKetThucHopLe}>
                        <input
                            type="datetime-local"
                            style={inputStyle}
                            value={form.ngayKetThuc}
                            onChange={(e) => setForm({ ...form, ngayKetThuc: e.target.value })}
                        />
                    </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 10 }}>
                    <Field label="Khách sạn *" error={errors.maKhachSan}>
                        <div ref={ksBoxRef} style={{ position: 'relative' }}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    border: `1px solid ${errors.maKhachSan ? '#dc2626' : '#cbd5e1'}`,
                                    borderRadius: 6,
                                    background: '#fff',
                                    paddingRight: 4,
                                }}
                            >
                                <input
                                    type="text"
                                    placeholder="Nhập tên hoặc chọn khách sạn..."
                                    value={ksText}
                                    onFocus={() => setMoDanhSachKS(true)}
                                    onChange={(e) => {
                                        setKsText(e.target.value);
                                        setForm((prev) => ({ ...prev, maKhachSan: '' }));
                                        setMoDanhSachKS(true);
                                        if (errors.maKhachSan) setErrors((prev) => ({ ...prev, maKhachSan: '' }));
                                    }}
                                    style={{
                                        ...inputStyle,
                                        border: 'none',
                                        outline: 'none',
                                        flex: 1,
                                        minWidth: 0,
                                    }}
                                />
                                {ksText && (
                                    <button
                                        type="button"
                                        title="Xóa"
                                        onClick={() => {
                                            setKsText('');
                                            setForm((prev) => ({ ...prev, maKhachSan: '' }));
                                            setMoDanhSachKS(true);
                                        }}
                                        style={{
                                            border: 'none',
                                            background: 'transparent',
                                            cursor: 'pointer',
                                            color: '#94a3b8',
                                            padding: 4,
                                            display: 'inline-flex',
                                        }}
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    title="Mở danh sách khách sạn"
                                    onClick={() => setMoDanhSachKS((prev) => !prev)}
                                    style={{
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#475569',
                                        padding: 4,
                                        display: 'inline-flex',
                                    }}
                                >
                                    {moDanhSachKS ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </button>
                            </div>

                            {moDanhSachKS && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 4px)',
                                        left: 0,
                                        right: 0,
                                        maxHeight: 220,
                                        overflowY: 'auto',
                                        background: '#fff',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: 8,
                                        boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                                        zIndex: 50,
                                    }}
                                >
                                    {filteredKhachSans.length === 0 ? (
                                        <div style={{ padding: 10, fontSize: 13, color: '#64748b', textAlign: 'center' }}>
                                            Không tìm thấy khách sạn phù hợp.
                                        </div>
                                    ) : (
                                        filteredKhachSans.map((ks) => {
                                            const active = String(ks.maKhachSan) === String(form.maKhachSan);
                                            return (
                                                <button
                                                    key={ks.maKhachSan}
                                                    type="button"
                                                    onClick={() => {
                                                        setForm((prev) => ({ ...prev, maKhachSan: ks.maKhachSan }));
                                                        setKsText(ks.tenKhachSan || '');
                                                        setMoDanhSachKS(false);
                                                        if (errors.maKhachSan) {
                                                            setErrors((prev) => ({ ...prev, maKhachSan: '' }));
                                                        }
                                                    }}
                                                    style={{
                                                        width: '100%',
                                                        textAlign: 'left',
                                                        border: 'none',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        background: active ? '#eff6ff' : '#fff',
                                                        padding: '8px 10px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        gap: 8,
                                                    }}
                                                >
                                                    <div style={{ minWidth: 0 }}>
                                                        <div
                                                            style={{
                                                                fontSize: 13,
                                                                fontWeight: 600,
                                                                color: active ? '#1d4ed8' : '#0f172a',
                                                            }}
                                                        >
                                                            {ks.tenKhachSan} {ks.hangSao ? `(${ks.hangSao}★)` : ''}
                                                        </div>
                                                        {ks.diaChi && (
                                                            <div
                                                                style={{
                                                                    fontSize: 11.5,
                                                                    color: '#64748b',
                                                                    whiteSpace: 'nowrap',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                }}
                                                            >
                                                                {ks.diaChi}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {active && <Check size={15} color="#2563eb" />}
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            )}
                        </div>
                    </Field>

                    <Field label="Số chỗ tối đa *" error={errors.soChoToiDa}>
                        <input
                            type="number"
                            min="1"
                            style={inputStyle}
                            value={form.soChoToiDa}
                            onChange={(e) => setForm({ ...form, soChoToiDa: e.target.value })}
                        />
                    </Field>

                    <Field label="Số chỗ còn lại *" error={errors.soChoConLai || errors.soChoHopLe}>
                        <input
                            type="number"
                            min="0"
                            style={inputStyle}
                            value={form.soChoConLai}
                            onChange={(e) => setForm({ ...form, soChoConLai: e.target.value })}
                        />
                    </Field>

                    <Field label="Trạng thái *" error={errors.trangThai}>
                        <select
                            style={inputStyle}
                            value={form.trangThai}
                            onChange={(e) => setForm({ ...form, trangThai: e.target.value })}
                        >
                            <option value="DANG_MO_BAN">Đang mở bán</option>
                            <option value="HET_CHO">Hết chỗ</option>
                            <option value="DANG_DIEN_RA">Đang diễn ra</option>
                            <option value="HOAN_THANH">Hoàn thành</option>
                            <option value="DA_HUY">Đã hủy</option>
                        </select>
                    </Field>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" disabled={saveMutation.isPending} style={btnPrimary}>
                        {saveMutation.isPending
                            ? 'Đang lưu...'
                            : editingId
                              ? 'Cập nhật lịch'
                              : '+ Thêm lịch khởi hành'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={resetForm}>
                            Hủy sửa
                        </button>
                    )}
                </div>
            </form>

            {isLoading ? (
                <p>Đang tải lịch khởi hành...</p>
            ) : list.length === 0 ? (
                <p style={{ color: '#64748b' }}>Tour này chưa có lịch khởi hành nào.</p>
            ) : (
                list.map((l) => (
                    <div
                        key={l.maLichKhoiHanh}
                        style={{
                            border: '1px solid #e2e8f0',
                            padding: 10,
                            borderRadius: 6,
                            marginBottom: 8,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <div>
                            <strong>
                                {new Date(l.ngayKhoiHanh).toLocaleString('vi-VN')} →{' '}
                                {new Date(l.ngayKetThuc).toLocaleString('vi-VN')}
                            </strong>
                            <div style={{ fontSize: 13, color: '#475569', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                                <Building2 size={13} />
                                <span>{l.tenKhachSan} ({l.hangSaoKhachSan} sao) · Chỗ: {l.soChoConLai}/{l.soChoToiDa} ·</span>
                                <strong>{l.tenTrangThai || l.trangThai}</strong>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(l.maLichKhoiHanh);
                                    setForm({
                                        maKhachSan: l.maKhachSan,
                                        ngayKhoiHanh: toInputDateTime(l.ngayKhoiHanh),
                                        ngayKetThuc: toInputDateTime(l.ngayKetThuc),
                                        soChoToiDa: l.soChoToiDa,
                                        soChoConLai: l.soChoConLai,
                                        trangThai: l.trangThai,
                                    });
                                    setKsText(l.tenKhachSan || '');
                                    setMoDanhSachKS(false);
                                    setErrors({});
                                    setGeneralErr('');
                                }}
                            >
                                Sửa
                            </button>
                            <button
                                type="button"
                                onClick={() => setDeletingItem(l)}
                                disabled={deleteMutation.isPending}
                                style={{ color: 'red' }}
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                ))
            )}

            <ConfirmModal
                open={Boolean(deletingItem)}
                variant="danger"
                title="Xác nhận xóa lịch khởi hành"
                message="Bạn có chắc chắn muốn xóa lịch khởi hành này?"
                detail={
                    deletingItem
                        ? `${new Date(deletingItem.ngayKhoiHanh).toLocaleString('vi-VN')} → ${new Date(deletingItem.ngayKetThuc).toLocaleString('vi-VN')}`
                        : ''
                }
                confirmText="Xác nhận xóa"
                loading={deleteMutation.isPending}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />
        </div>
    );
}

function ImageUploadBox({ value, onChange }) {
    const fileInputRef = useRef(null);
    const uploadMutation = useUploadImage();
    const deleteMutation = useDeleteUploadedImage();
    const [dragging, setDragging] = useState(false);
    const [uploadErr, setUploadErr] = useState('');

    const handleFileUpload = async (file) => {
        if (!file) return;
        if (!file.type || !file.type.startsWith('image/')) {
            setUploadErr('Vui lòng chỉ chọn hoặc dán file ảnh (JPG, PNG, WEBP, GIF).');
            return;
        }
        setUploadErr('');
        try {
            const oldUrl = value;
            const res = await uploadMutation.mutateAsync(file);
            onChange(res.url);
            // Nếu trước đó đã upload 1 ảnh tạm trên server thì dọn file cũ
            if (oldUrl && oldUrl.includes('/uploads/tours/') && oldUrl !== res.url) {
                deleteMutation.mutate(oldUrl);
            }
        } catch (err) {
            setUploadErr(parseApiError(err, 'Tải ảnh lên thất bại.').message);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
    };

    const handlePaste = (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (const item of items) {
            if (item.type.startsWith('image/')) {
                e.preventDefault();
                const file = item.getAsFile();
                if (file) handleFileUpload(file);
                return;
            }
        }
    };

    const handleRemoveImage = () => {
        if (value && value.includes('/uploads/tours/')) {
            deleteMutation.mutate(value);
        }
        onChange('');
        setUploadErr('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div>
            <div
                tabIndex={0}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onPaste={handlePaste}
                style={{
                    border: `2px dashed ${dragging ? '#0f172a' : '#94a3b8'}`,
                    background: dragging ? '#f1f5f9' : '#f8fafc',
                    borderRadius: 8,
                    padding: 14,
                    textAlign: 'center',
                    outline: 'none',
                    cursor: 'pointer',
                }}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                    }}
                />

                {uploadMutation.isPending ? (
                    <div style={{ padding: 20, color: '#0f172a', fontWeight: 600 }}>
                        Đang tải ảnh lên server...
                    </div>
                ) : value ? (
                    <div onClick={(e) => e.stopPropagation()}>
                        <img
                            src={value}
                            alt="Xem trước ảnh tour"
                            style={{
                                maxWidth: '100%',
                                maxHeight: 180,
                                borderRadius: 6,
                                objectFit: 'cover',
                                marginBottom: 8,
                            }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                            <button type="button" onClick={() => fileInputRef.current?.click()}>
                                Đổi ảnh khác
                            </button>
                            <button type="button" onClick={handleRemoveImage} style={{ color: 'red' }}>
                                Xóa ảnh
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ padding: '12px 6px', color: '#475569', fontSize: 13 }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>
                            Kéo thả ảnh vào đây, bấm để chọn từ máy, hoặc click vào khung rồi nhấn Ctrl+V để dán ảnh
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                            Hỗ trợ JPG, PNG, WEBP, GIF (tối đa 10MB)
                        </div>
                    </div>
                )}
            </div>

            {/* Vẫn cho phép xem/chỉnh trực tiếp link API hoặc dán link ảnh online */}
            <input
                style={{ ...inputStyle, marginTop: 8, fontSize: 12 }}
                placeholder="Link ảnh API tự động điền sau khi tải lên (hoặc dán link ảnh trực tiếp)..."
                value={value}
                onPaste={handlePaste}
                onChange={(e) => onChange(e.target.value)}
            />

            {uploadErr && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{uploadErr}</div>}
        </div>
    );
}

function Field({ label, error, children }) {
    return (
        <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{label}</label>
            {children}
            {error && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 3 }}>{error}</div>}
        </div>
    );
}

const tabBtnStyle = (active, disabled) => ({
    padding: '8px 14px',
    borderRadius: 6,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    background: active ? '#0f172a' : '#e2e8f0',
    color: active ? '#fff' : disabled ? '#94a3b8' : '#0f172a',
    fontWeight: 600,
    fontSize: 13,
});

const inputStyle = { width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' };
const btnPrimary = { padding: '8px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const thStyle = { padding: 10, fontSize: 13 };
const tdStyle = { padding: 10, fontSize: 14, verticalAlign: 'top' };
const backdropStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modalStyle = { background: '#fff', padding: 24, borderRadius: 10, width: '92%', maxWidth: 820, maxHeight: '90vh', overflowY: 'auto' };
