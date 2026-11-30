import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../../components/common/ConfirmModal';
import './tourManage.css';
import {
    parseAdminUserError,
    useAdminUsers,
    useCreateAdminUser,
    useDeleteAdminUser,
    useToggleAdminUserStatus,
    useUpdateAdminUser,
} from '../../hooks/useAdminUsers';

const EMPTY_CREATE_FORM = {
    hoTen: '',
    email: '',
    soDienThoai: '',
    ngaySinh: '',
    cccdHoChieu: '',
    matKhau: '',
    xacNhanMatKhau: '',
    vaiTro: 'KHACH_HANG',
};

const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('vi-VN');
};

export default function UserManage() {
    const { user: currentAdmin } = useAuth();

    // Bộ lọc và phân trang
    const [searchInput, setSearchInput] = useState('');
    const [tuKhoa, setTuKhoa] = useState('');
    const [searchErr, setSearchErr] = useState('');
    const [vaiTroTim, setVaiTroTim] = useState('');
    const [trangThaiTim, setTrangThaiTim] = useState('');
    const [page, setPage] = useState(0);

    const queryParams = {
        tuKhoa: tuKhoa || undefined,
        vaiTro: vaiTroTim || undefined,
        trangThai: trangThaiTim === '' ? undefined : trangThaiTim === 'true',
        trang: page,
        size: 10,
    };

    const {
        data: userPage,
        isLoading,
        isError,
        error: fetchError,
        refetch,
    } = useAdminUsers(queryParams);

    const createMutation = useCreateAdminUser();
    const updateMutation = useUpdateAdminUser();
    const toggleMutation = useToggleAdminUserStatus();
    const deleteMutation = useDeleteAdminUser();

    const users = userPage?.content || [];
    const totalPages = userPage?.totalPages || 0;
    const hasFilter = Boolean(tuKhoa || vaiTroTim || trangThaiTim !== '');

    // Modal Thêm / Sửa / Chi tiết
    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form, setForm] = useState(EMPTY_CREATE_FORM);
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState('');

    const [detailUser, setDetailUser] = useState(null);
    const [confirmState, setConfirmState] = useState(null); // { type: 'toggle' | 'delete', user }
    const [pageNotice, setPageNotice] = useState(null);

    // Tìm kiếm tài khoản
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchInput.trim();
        if (trimmed.length > 100) {
            setSearchErr('Từ khóa tìm kiếm không được vượt quá 100 ký tự');
            return;
        }
        setSearchErr('');
        setTuKhoa(trimmed);
        setPage(0);
    };

    const handleClearFilter = () => {
        setSearchInput('');
        setTuKhoa('');
        setSearchErr('');
        setVaiTroTim('');
        setTrangThaiTim('');
        setPage(0);
    };

    // Mở modal thêm tài khoản
    const openCreateModal = () => {
        setEditingUser(null);
        setForm(EMPTY_CREATE_FORM);
        setFieldErrors({});
        setGeneralError('');
        setFormModalOpen(true);
    };

    // Mở modal sửa tài khoản
    const openEditModal = (u) => {
        setEditingUser(u);
        setForm({
            hoTen: u.hoTen || '',
            email: u.email || '',
            soDienThoai: u.soDienThoai || '',
            ngaySinh: u.ngaySinh || '',
            cccdHoChieu: u.cccdHoChieu || '',
            matKhau: '',
            xacNhanMatKhau: '',
            vaiTro: u.vaiTro || 'KHACH_HANG',
        });
        setFieldErrors({});
        setGeneralError('');
        setFormModalOpen(true);
    };

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    // Gửi form thêm hoặc sửa lên backend để kiểm tra dữ liệu
    const handleSubmitForm = async (e) => {
        e.preventDefault();
        if (createMutation.isPending || updateMutation.isPending) return;

        // Kiểm tra mật khẩu xác nhận khi thêm mới (trường chỉ tồn tại ở FE)
        if (!editingUser && form.matKhau && form.matKhau !== form.xacNhanMatKhau) {
            setFieldErrors({ xacNhanMatKhau: 'Mật khẩu xác nhận không trùng khớp' });
            setGeneralError('Mật khẩu xác nhận không trùng khớp.');
            return;
        }

        setFieldErrors({});
        setGeneralError('');

        try {
            if (editingUser) {
                const payload = {
                    hoTen: form.hoTen.trim(),
                    soDienThoai: form.soDienThoai.trim(),
                    ngaySinh: form.ngaySinh || null,
                    cccdHoChieu: form.cccdHoChieu.trim().toUpperCase(),
                    vaiTro: form.vaiTro,
                };
                await updateMutation.mutateAsync({
                    maNguoiDung: editingUser.maNguoiDung,
                    payload,
                });
                setPageNotice({ type: 'success', text: 'Cập nhật tài khoản thành công' });
            } else {
                const payload = {
                    hoTen: form.hoTen.trim(),
                    email: form.email.trim(),
                    soDienThoai: form.soDienThoai.trim(),
                    ngaySinh: form.ngaySinh || null,
                    cccdHoChieu: form.cccdHoChieu.trim().toUpperCase(),
                    matKhau: form.matKhau,
                    vaiTro: form.vaiTro,
                };
                await createMutation.mutateAsync(payload);
                setPageNotice({ type: 'success', text: 'Thêm tài khoản thành công' });
            }
            setFormModalOpen(false);
        } catch (err) {
            const parsed = parseAdminUserError(err, 'Lưu tài khoản thất bại.');
            setFieldErrors(parsed.fieldErrors);
            setGeneralError(parsed.message);
        }
    };

    // Mở modal xác nhận khóa hoặc mở khóa tài khoản
    const handleToggleStatus = (u) => {
        setConfirmState({ type: 'toggle', user: u });
    };

    // Mở modal xác nhận xóa tài khoản
    const handleDeleteUser = (u) => {
        setConfirmState({ type: 'delete', user: u });
    };

    const handleConfirmAction = async () => {
        if (!confirmState) return;
        const { type, user: target } = confirmState;

        try {
            if (type === 'toggle') {
                const updated = await toggleMutation.mutateAsync(target.maNguoiDung);
                setPageNotice({
                    type: 'success',
                    text: updated.trangThai ? 'Mở khóa tài khoản thành công' : 'Khóa tài khoản thành công',
                });
            } else if (type === 'delete') {
                await deleteMutation.mutateAsync(target.maNguoiDung);
                setPageNotice({ type: 'success', text: 'Xóa tài khoản thành công' });
            }
            setConfirmState(null);
        } catch (err) {
            setPageNotice({
                type: 'error',
                text: parseAdminUserError(
                    err,
                    type === 'toggle'
                        ? 'Không thể thay đổi trạng thái tài khoản.'
                        : 'Không thể xóa tài khoản này.'
                ).message,
            });
            setConfirmState(null);
        }
    };

    const fetchErrorMsg = isError
        ? parseAdminUserError(fetchError, 'Không thể tải danh sách tài khoản.').message
        : null;

    const isSaving = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="tm-page">
            <div className="tm-header">
                <h2 className="tm-title">Quản lý Tài khoản</h2>
                <button type="button" onClick={openCreateModal} className="tm-btn-primary">
                    + Thêm tài khoản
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
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <input
                        type="text"
                        placeholder="Tìm theo họ tên, email hoặc SĐT..."
                        value={searchInput}
                        onChange={(e) => {
                            setSearchInput(e.target.value);
                            if (searchErr) setSearchErr('');
                        }}
                        className="tm-filter-input"
                    />
                    {searchErr && (
                        <span style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{searchErr}</span>
                    )}
                </div>

                <select
                    value={vaiTroTim}
                    onChange={(e) => {
                        setVaiTroTim(e.target.value);
                        setPage(0);
                    }}
                    className="tm-filter-select"
                >
                    <option value="">-- Tất cả vai trò --</option>
                    <option value="KHACH_HANG">Khách hàng</option>
                    <option value="QUAN_TRI_VIEN">Quản trị viên</option>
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
                    <option value="true">Hoạt động</option>
                    <option value="false">Bị khóa</option>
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

            {/* Bảng danh sách tài khoản */}
            <div className="tm-table-card">
                {isLoading ? (
                    <div className="tm-state-cell">Đang tải danh sách tài khoản...</div>
                ) : (
                    <table className="tm-table">
                        <thead>
                            <tr>
                                <th className="tm-col-id">Mã</th>
                                <th className="tm-col-name">Họ tên & Email</th>
                                <th className="tm-col-nowrap">Số điện thoại</th>
                                <th className="tm-col-nowrap">Vai trò</th>
                                <th className="tm-col-status">Trạng thái</th>
                                <th className="tm-col-nowrap">Ngày tạo</th>
                                <th className="tm-col-nowrap">Đơn hàng</th>
                                <th className="tm-col-actions">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="tm-state-cell">
                                        {hasFilter
                                            ? 'Không tìm thấy tài khoản phù hợp với từ khóa tìm kiếm.'
                                            : 'Hiện chưa có tài khoản nào trong hệ thống.'}
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => {
                                    const isSelf = currentAdmin?.maNguoiDung === u.maNguoiDung;
                                    return (
                                        <tr key={u.maNguoiDung}>
                                            <td className="tm-col-id">#{u.maNguoiDung}</td>
                                            <td className="tm-col-name">
                                                <div className="tm-tour-name">
                                                    {u.hoTen}{' '}
                                                    {isSelf && (
                                                        <span style={{ fontSize: 11, color: '#2563eb' }}>
                                                            (Bạn)
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="tm-tour-dest">{u.email}</div>
                                            </td>
                                            <td className="tm-col-nowrap">{u.soDienThoai}</td>
                                            <td className="tm-col-nowrap">
                                                <span
                                                    className="tm-badge"
                                                    style={{
                                                        background:
                                                            u.vaiTro === 'QUAN_TRI_VIEN'
                                                                ? '#ede9fe'
                                                                : '#f1f5f9',
                                                        color:
                                                            u.vaiTro === 'QUAN_TRI_VIEN'
                                                                ? '#6d28d9'
                                                                : '#334155',
                                                    }}
                                                >
                                                    {u.tenVaiTro || u.vaiTro}
                                                </span>
                                            </td>
                                            <td className="tm-col-status">
                                                <span
                                                    className={`tm-badge ${
                                                        u.trangThai
                                                            ? 'tm-badge--active'
                                                            : 'tm-badge--paused'
                                                    }`}
                                                >
                                                    {u.tenTrangThai || (u.trangThai ? 'Hoạt động' : 'Bị khóa')}
                                                </span>
                                            </td>
                                            <td className="tm-col-nowrap">{formatDate(u.ngayTao)}</td>
                                            <td className="tm-col-nowrap" style={{ textAlign: 'center' }}>
                                                {u.soDonHang ?? 0}
                                            </td>
                                            <td className="tm-col-actions">
                                                <div className="tm-actions-grid">
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--itinerary"
                                                        onClick={() => setDetailUser(u)}
                                                    >
                                                        Chi tiết
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--edit"
                                                        onClick={() => openEditModal(u)}
                                                    >
                                                        Sửa
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--departure"
                                                        disabled={isSelf || toggleMutation.isPending}
                                                        title={isSelf ? 'Không thể tự khóa tài khoản đang đăng nhập' : ''}
                                                        onClick={() => handleToggleStatus(u)}
                                                    >
                                                        {u.trangThai ? 'Khóa' : 'Mở khóa'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="tm-action-btn tm-action-btn--delete"
                                                        disabled={isSelf || deleteMutation.isPending}
                                                        title={isSelf ? 'Không thể tự xóa tài khoản đang đăng nhập' : ''}
                                                        onClick={() => handleDeleteUser(u)}
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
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

            {/* Modal xem chi tiết tài khoản */}
            {detailUser && (
                <div style={backdropStyle} onClick={() => setDetailUser(null)}>
                    <div style={{ ...modalStyle, maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <h3 style={{ margin: 0 }}>Chi tiết tài khoản #{detailUser.maNguoiDung}</h3>
                            <button type="button" className="om-close-btn" onClick={() => setDetailUser(null)} aria-label="Đóng">
                                <X size={16} />
                            </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 10, fontSize: 14 }}>
                            <strong>Họ tên:</strong> <span>{detailUser.hoTen}</span>
                            <strong>Email:</strong> <span>{detailUser.email}</span>
                            <strong>Số điện thoại:</strong> <span>{detailUser.soDienThoai}</span>
                            <strong>Ngày sinh:</strong> <span>{formatDate(detailUser.ngaySinh)}</span>
                            <strong>CCCD / Hộ chiếu:</strong> <span>{detailUser.cccdHoChieu}</span>
                            <strong>Vai trò:</strong> <span>{detailUser.tenVaiTro}</span>
                            <strong>Trạng thái:</strong> <span>{detailUser.tenTrangThai}</span>
                            <strong>Ngày tạo:</strong> <span>{formatDate(detailUser.ngayTao)}</span>
                            <strong>Số đơn đã đặt:</strong> <span>{detailUser.soDonHang ?? 0}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
                            <button type="button" onClick={() => setDetailUser(null)} className="tm-btn-primary">
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal thêm hoặc sửa tài khoản */}
            {formModalOpen && (
                <div style={backdropStyle} onClick={() => setFormModalOpen(false)}>
                    <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <h3 style={{ margin: 0 }}>
                                {editingUser
                                    ? `Cập nhật tài khoản #${editingUser.maNguoiDung}`
                                    : 'Thêm tài khoản mới'}
                            </h3>
                            <button type="button" className="om-close-btn" onClick={() => setFormModalOpen(false)} aria-label="Đóng">
                                <X size={16} />
                            </button>
                        </div>

                        {generalError && (
                            <div className="tm-notice tm-notice--error" style={{ marginBottom: 12 }}>
                                {generalError}
                            </div>
                        )}

                        <form onSubmit={handleSubmitForm} noValidate>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <Field label="Họ và tên *" error={fieldErrors.hoTen}>
                                    <input
                                        style={inputStyle}
                                        placeholder="Nguyễn Văn A"
                                        value={form.hoTen}
                                        onChange={(e) => handleChange('hoTen', e.target.value)}
                                    />
                                </Field>

                                <Field label="Email *" error={fieldErrors.email}>
                                    <input
                                        type="email"
                                        style={{
                                            ...inputStyle,
                                            background: editingUser ? '#f1f5f9' : '#fff',
                                            cursor: editingUser ? 'not-allowed' : 'text',
                                        }}
                                        disabled={Boolean(editingUser)}
                                        placeholder="example@email.com"
                                        value={form.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                    />
                                </Field>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <Field label="Số điện thoại *" error={fieldErrors.soDienThoai}>
                                    <input
                                        style={inputStyle}
                                        placeholder="0901234567"
                                        value={form.soDienThoai}
                                        onChange={(e) => handleChange('soDienThoai', e.target.value)}
                                    />
                                </Field>

                                <Field label="Ngày sinh (từ 18 tuổi) *" error={fieldErrors.ngaySinh}>
                                    <input
                                        type="date"
                                        style={inputStyle}
                                        value={form.ngaySinh}
                                        onChange={(e) => handleChange('ngaySinh', e.target.value)}
                                    />
                                </Field>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <Field label="CCCD / Hộ chiếu *" error={fieldErrors.cccdHoChieu}>
                                    <input
                                        style={inputStyle}
                                        placeholder="012345678901 hoặc B1234567"
                                        value={form.cccdHoChieu}
                                        onChange={(e) => handleChange('cccdHoChieu', e.target.value)}
                                    />
                                </Field>

                                <Field label="Vai trò *" error={fieldErrors.vaiTro}>
                                    <select
                                        style={inputStyle}
                                        value={form.vaiTro}
                                        onChange={(e) => handleChange('vaiTro', e.target.value)}
                                    >
                                        <option value="KHACH_HANG">Khách hàng</option>
                                        <option value="QUAN_TRI_VIEN">Quản trị viên</option>
                                    </select>
                                </Field>
                            </div>

                            {!editingUser && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <Field label="Mật khẩu (tối thiểu 8 ký tự) *" error={fieldErrors.matKhau}>
                                        <input
                                            type="password"
                                            style={inputStyle}
                                            placeholder="Nhập mật khẩu"
                                            value={form.matKhau}
                                            onChange={(e) => handleChange('matKhau', e.target.value)}
                                        />
                                    </Field>

                                    <Field label="Xác nhận mật khẩu *" error={fieldErrors.xacNhanMatKhau}>
                                        <input
                                            type="password"
                                            style={inputStyle}
                                            placeholder="Nhập lại mật khẩu"
                                            value={form.xacNhanMatKhau}
                                            onChange={(e) => handleChange('xacNhanMatKhau', e.target.value)}
                                        />
                                    </Field>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                                <button
                                    type="button"
                                    onClick={() => setFormModalOpen(false)}
                                    className="tm-action-btn tm-action-btn--itinerary"
                                    style={{ height: 40, padding: '0 16px' }}
                                >
                                    Hủy
                                </button>
                                <button type="submit" disabled={isSaving} className="tm-btn-primary">
                                    {isSaving
                                        ? 'Đang lưu...'
                                        : editingUser
                                          ? 'Lưu thay đổi'
                                          : 'Lưu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Modal Xác nhận Khóa / Mở khóa / Xóa tài khoản */}
            <ConfirmModal
                open={Boolean(confirmState)}
                variant={
                    confirmState?.type === 'delete'
                        ? 'danger'
                        : confirmState?.user?.trangThai
                          ? 'warning'
                          : 'success'
                }
                title={
                    confirmState?.type === 'delete'
                        ? 'Xác nhận xóa tài khoản'
                        : confirmState?.user?.trangThai
                          ? 'Xác nhận khóa tài khoản'
                          : 'Xác nhận mở khóa tài khoản'
                }
                message={
                    confirmState?.type === 'delete'
                        ? 'Bạn có chắc chắn muốn xóa tài khoản này khỏi hệ thống? Thao tác này không thể hoàn tác.'
                        : confirmState?.user?.trangThai
                          ? 'Tài khoản bị khóa sẽ không thể đăng nhập vào hệ thống cho đến khi được mở khóa lại.'
                          : 'Tài khoản sẽ được kích hoạt hoạt động trở lại bình thường.'
                }
                detail={
                    confirmState?.user
                        ? `${confirmState.user.hoTen} — ${confirmState.user.email}`
                        : ''
                }
                confirmText={
                    confirmState?.type === 'delete'
                        ? 'Xác nhận xóa'
                        : confirmState?.user?.trangThai
                          ? 'Xác nhận khóa'
                          : 'Xác nhận mở khóa'
                }
                loading={toggleMutation.isPending || deleteMutation.isPending}
                onConfirm={handleConfirmAction}
                onCancel={() => setConfirmState(null)}
            />
        </div>
    );
}

function Field({ label, error, children }) {
    return (
        <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                {label}
            </label>
            {children}
            {error && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 3 }}>{error}</div>}
        </div>
    );
}

const inputStyle = {
    width: '100%',
    height: 38,
    padding: '0 10px',
    borderRadius: 6,
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
    fontSize: 14,
};

const backdropStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 16,
};

const modalStyle = {
    background: '#fff',
    padding: 24,
    borderRadius: 12,
    width: '100%',
    maxWidth: 660,
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
};
