import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    Calendar,
    CreditCard,
    MapPin,
    Edit3,
    KeyRound,
    ShieldCheck,
    LogOut,
    X,
    CheckCircle2,
    AlertCircle,
    ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi, parseAuthError } from '../api/auth/authApi';
import LichSuDonHangPanel from '../components/account/LichSuDonHangPanel';

const formatDateDisplay = (val) => {
    if (!val) return 'Chưa cập nhật';
    const parts = String(val).trim().split('T')[0].split('-');
    if (parts.length !== 3) return String(val);
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const normalizeDateInput = (val) => {
    if (!val) return '';
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(val).trim());
    return match ? match[1] : '';
};

export default function AccountPage() {
    const navigate = useNavigate();
    const { user, isAdmin, loadingSession, logout, updateUserLocal } = useAuth();

    const [banner, setBanner] = useState(null); // { type: 'success' | 'error', text }
    const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'orders'

    // Modal chỉnh sửa hồ sơ
    const [editOpen, setEditOpen] = useState(false);
    const [profileForm, setProfileForm] = useState({
        hoTen: '',
        email: '',
        soDienThoai: '',
        ngaySinh: '',
        cccdHoChieu: '',
        diaChi: '',
    });
    const [profileErrors, setProfileErrors] = useState({});
    const [profileErrorMsg, setProfileErrorMsg] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);

    // Modal đổi mật khẩu
    const [passOpen, setPassOpen] = useState(false);
    const [passForm, setPassForm] = useState({
        matKhauCu: '',
        matKhauMoi: '',
        xacNhanMatKhau: '',
    });
    const [passErrorMsg, setPassErrorMsg] = useState('');
    const [savingPass, setSavingPass] = useState(false);

    // Đồng bộ thông tin mới nhất từ backend khi mở trang
    useEffect(() => {
        if (!user) return;
        let active = true;
        authApi
            .getMe()
            .then((fresh) => {
                if (active && fresh) updateUserLocal(fresh);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const showSuccess = (text) => {
        setBanner({ type: 'success', text });
        setTimeout(() => setBanner(null), 4000);
    };

    const openEditModal = () => {
        if (!user) return;
        setProfileForm({
            hoTen: user.hoTen || '',
            email: user.email || '',
            soDienThoai: user.soDienThoai || '',
            ngaySinh: normalizeDateInput(user.ngaySinh),
            cccdHoChieu: user.cccdHoChieu || '',
            diaChi: user.diaChi || '',
        });
        setProfileErrors({});
        setProfileErrorMsg('');
        setEditOpen(true);
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setProfileErrors({});
        setProfileErrorMsg('');

        if (!profileForm.hoTen.trim() || !profileForm.email.trim() || !profileForm.soDienThoai.trim()) {
            setProfileErrorMsg('Vui lòng nhập đầy đủ Họ tên, Email và Số điện thoại.');
            return;
        }

        try {
            setSavingProfile(true);
            const updated = await authApi.capNhatHoSo({
                hoTen: profileForm.hoTen.trim(),
                email: profileForm.email.trim(),
                soDienThoai: profileForm.soDienThoai.trim(),
                ngaySinh: profileForm.ngaySinh || null,
                cccdHoChieu: profileForm.cccdHoChieu.trim() || null,
                diaChi: profileForm.diaChi.trim() || null,
            });
            updateUserLocal(updated);
            setEditOpen(false);
            showSuccess('Cập nhật thông tin tài khoản thành công.');
        } catch (err) {
            const parsed = parseAuthError(err, 'Không thể cập nhật thông tin tài khoản.');
            setProfileErrors(parsed.fieldErrors || {});
            setProfileErrorMsg(parsed.message);
        } finally {
            setSavingProfile(false);
        }
    };

    const openPassModal = () => {
        setPassForm({ matKhauCu: '', matKhauMoi: '', xacNhanMatKhau: '' });
        setPassErrorMsg('');
        setPassOpen(true);
    };

    const handleSavePassword = async (e) => {
        e.preventDefault();
        setPassErrorMsg('');

        if (!passForm.matKhauCu || !passForm.matKhauMoi || !passForm.xacNhanMatKhau) {
            setPassErrorMsg('Vui lòng nhập đầy đủ các trường mật khẩu.');
            return;
        }
        if (passForm.matKhauMoi.length < 8) {
            setPassErrorMsg('Mật khẩu mới phải có tối thiểu 8 ký tự.');
            return;
        }
        if (passForm.matKhauMoi !== passForm.xacNhanMatKhau) {
            setPassErrorMsg('Mật khẩu xác nhận không khớp.');
            return;
        }

        try {
            setSavingPass(true);
            await authApi.doiMatKhau({
                matKhauCu: passForm.matKhauCu,
                matKhauMoi: passForm.matKhauMoi,
            });
            setPassOpen(false);
            showSuccess('Đổi mật khẩu thành công.');
        } catch (err) {
            const parsed = parseAuthError(err, 'Không thể đổi mật khẩu.');
            setPassErrorMsg(parsed.message);
        } finally {
            setSavingPass(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    if (loadingSession) {
        return (
            <div style={{ maxWidth: 820, margin: '48px auto', padding: '0 20px', textAlign: 'center', color: '#64748b' }}>
                Đang tải thông tin tài khoản...
            </div>
        );
    }

    if (!user) {
        return (
            <div style={{ maxWidth: 640, margin: '56px auto', padding: '0 20px', minHeight: '55vh' }}>
                <div
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '44px 24px',
                        textAlign: 'center',
                    }}
                >
                    <User size={48} color="#94a3b8" style={{ marginBottom: 12 }} />
                    <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Bạn chưa đăng nhập</h2>
                    <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14.5 }}>
                        Hãy bấm <strong>Đăng nhập / Đăng ký</strong> ở thanh trên cùng để đăng nhập và quản lý thông tin tài khoản của bạn.
                    </p>
                    <Link
                        to="/"
                        style={{
                            display: 'inline-block',
                            padding: '10px 20px',
                            borderRadius: 10,
                            background: '#0f172a',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: 14,
                        }}
                    >
                        Về trang chủ
                    </Link>
                </div>
            </div>
        );
    }

    const avatarChar = (user.hoTen || user.email || 'U').charAt(0).toUpperCase();

    return (
        <div style={{ maxWidth: 840, margin: '36px auto', padding: '0 20px 56px', minHeight: '62vh' }}>
            {banner && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 16px',
                        borderRadius: 10,
                        marginBottom: 18,
                        background: banner.type === 'success' ? '#f0fdf4' : '#fef2f2',
                        border: `1px solid ${banner.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
                        color: banner.type === 'success' ? '#166534' : '#991b1b',
                        fontSize: 14,
                        fontWeight: 600,
                    }}
                >
                    {banner.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                    <span>{banner.text}</span>
                </div>
            )}

            {/* Header hồ sơ */}
            <div
                style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 16,
                    marginBottom: 18,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            background: '#0f172a',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 26,
                            fontWeight: 800,
                        }}
                    >
                        {avatarChar}
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <h1 style={{ margin: 0, fontSize: 22, color: '#0f172a' }}>{user.hoTen}</h1>
                            <span
                                style={{
                                    padding: '3px 10px',
                                    borderRadius: 999,
                                    fontSize: 12,
                                    fontWeight: 700,
                                    background: isAdmin ? '#dbeafe' : '#f1f5f9',
                                    color: isAdmin ? '#1d4ed8' : '#334155',
                                }}
                            >
                                {isAdmin ? 'Quản trị viên' : 'Khách hàng'}
                            </span>
                        </div>
                        <div style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>{user.email}</div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" onClick={openEditModal} style={btnPrimaryStyle}>
                        <Edit3 size={16} />
                        <span>Chỉnh sửa thông tin</span>
                    </button>
                    <button type="button" onClick={openPassModal} style={btnSecondaryStyle}>
                        <KeyRound size={16} />
                        <span>Đổi mật khẩu</span>
                    </button>
                </div>
            </div>

            {/* Tab chuyen doi Ho so / Lich su don hang */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    style={activeTab === 'profile' ? btnPrimaryStyle : btnSecondaryStyle}
                >
                    <User size={16} />
                    <span>Thông tin cá nhân</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    style={activeTab === 'orders' ? btnPrimaryStyle : btnSecondaryStyle}
                >
                    <ShoppingCart size={16} />
                    <span>Lịch sử đơn hàng</span>
                </button>
            </div>

            {activeTab === 'orders' ? (
                <div style={{ marginBottom: 18 }}>
                    <LichSuDonHangPanel />
                </div>
            ) : (
                /* Chi tiết thông tin cá nhân */
                <div
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: 24,
                        marginBottom: 18,
                    }}
                >
                    <h2 style={{ margin: '0 0 16px', fontSize: 17, color: '#0f172a' }}>Thông tin cá nhân</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                        <InfoTile icon={<User size={16} />} label="Họ và tên" value={user.hoTen || 'Chưa cập nhật'} />
                        <InfoTile icon={<Mail size={16} />} label="Email" value={user.email || 'Chưa cập nhật'} />
                        <InfoTile icon={<Phone size={16} />} label="Số điện thoại" value={user.soDienThoai || 'Chưa cập nhật'} />
                        <InfoTile icon={<Calendar size={16} />} label="Ngày sinh" value={formatDateDisplay(user.ngaySinh)} />
                        <InfoTile icon={<CreditCard size={16} />} label="CCCD / Hộ chiếu" value={user.cccdHoChieu || 'Chưa cập nhật'} />
                        <InfoTile icon={<MapPin size={16} />} label="Địa chỉ" value={user.diaChi || 'Chưa cập nhật'} />
                    </div>
                </div>
            )}

            {/* Lối tắt nhanh */}
            <div
                style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                }}
            >
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link to="/cart" style={{ ...btnSecondaryStyle, textDecoration: 'none' }}>
                        <ShoppingCart size={16} />
                        <span>Giỏ hàng của tôi</span>
                    </Link>
                    {isAdmin && (
                        <Link to="/admin" style={{ ...btnSecondaryStyle, textDecoration: 'none' }}>
                            <ShieldCheck size={16} />
                            <span>Khu vực quản trị</span>
                        </Link>
                    )}
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 16px',
                        borderRadius: 10,
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                    }}
                >
                    <LogOut size={16} />
                    <span>Đăng xuất</span>
                </button>
            </div>

            {/* Modal chỉnh sửa hồ sơ */}
            {editOpen && (
                <div style={backdropStyle} onClick={() => setEditOpen(false)}>
                    <div style={modalCardStyle} onClick={(e) => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>Chỉnh sửa thông tin cá nhân</h3>
                            <button type="button" onClick={() => setEditOpen(false)} style={closeBtnStyle}>
                                <X size={18} />
                            </button>
                        </div>

                        {profileErrorMsg && (
                            <div style={errorBoxStyle}>{profileErrorMsg}</div>
                        )}

                        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <Field
                                label="Họ và tên *"
                                value={profileForm.hoTen}
                                onChange={(v) => setProfileForm((p) => ({ ...p, hoTen: v }))}
                                error={profileErrors.hoTen}
                            />
                            <Field
                                label="Email *"
                                type="email"
                                value={profileForm.email}
                                onChange={(v) => setProfileForm((p) => ({ ...p, email: v }))}
                                error={profileErrors.email}
                            />
                            <Field
                                label="Số điện thoại *"
                                value={profileForm.soDienThoai}
                                onChange={(v) => setProfileForm((p) => ({ ...p, soDienThoai: v }))}
                                error={profileErrors.soDienThoai}
                            />
                            <Field
                                label="Ngày sinh"
                                type="date"
                                value={profileForm.ngaySinh}
                                onChange={(v) => setProfileForm((p) => ({ ...p, ngaySinh: v }))}
                                error={profileErrors.ngaySinh}
                            />
                            <Field
                                label="CCCD / Hộ chiếu"
                                value={profileForm.cccdHoChieu}
                                onChange={(v) => setProfileForm((p) => ({ ...p, cccdHoChieu: v }))}
                                error={profileErrors.cccdHoChieu}
                            />
                            <Field
                                label="Địa chỉ"
                                value={profileForm.diaChi}
                                onChange={(v) => setProfileForm((p) => ({ ...p, diaChi: v }))}
                                error={profileErrors.diaChi}
                            />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                                <button type="button" onClick={() => setEditOpen(false)} style={btnSecondaryStyle}>
                                    Hủy
                                </button>
                                <button type="submit" disabled={savingProfile} style={btnPrimaryStyle}>
                                    {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal đổi mật khẩu */}
            {passOpen && (
                <div style={backdropStyle} onClick={() => setPassOpen(false)}>
                    <div style={modalCardStyle} onClick={(e) => e.stopPropagation()}>
                        <div style={modalHeaderStyle}>
                            <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>Đổi mật khẩu</h3>
                            <button type="button" onClick={() => setPassOpen(false)} style={closeBtnStyle}>
                                <X size={18} />
                            </button>
                        </div>

                        {passErrorMsg && <div style={errorBoxStyle}>{passErrorMsg}</div>}

                        <form onSubmit={handleSavePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <Field
                                label="Mật khẩu hiện tại *"
                                type="password"
                                value={passForm.matKhauCu}
                                onChange={(v) => setPassForm((p) => ({ ...p, matKhauCu: v }))}
                            />
                            <Field
                                label="Mật khẩu mới * (tối thiểu 8 ký tự)"
                                type="password"
                                value={passForm.matKhauMoi}
                                onChange={(v) => setPassForm((p) => ({ ...p, matKhauMoi: v }))}
                            />
                            <Field
                                label="Xác nhận mật khẩu mới *"
                                type="password"
                                value={passForm.xacNhanMatKhau}
                                onChange={(v) => setPassForm((p) => ({ ...p, xacNhanMatKhau: v }))}
                            />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                                <button type="button" onClick={() => setPassOpen(false)} style={btnSecondaryStyle}>
                                    Hủy
                                </button>
                                <button type="submit" disabled={savingPass} style={btnPrimaryStyle}>
                                    {savingPass ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function InfoTile({ icon, label, value }) {
    return (
        <div
            style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: '12px 14px',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 12.5, marginBottom: 4 }}>
                {icon}
                <span>{label}</span>
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0f172a' }}>{value}</div>
        </div>
    );
}

function Field({ label, value, onChange, type = 'text', error }) {
    return (
        <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 5 }}>
                {label}
            </label>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: 9,
                    border: `1px solid ${error ? '#dc2626' : '#cbd5e1'}`,
                    fontSize: 14,
                    color: '#0f172a',
                    background: '#ffffff',
                }}
            />
            {error && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{error}</div>}
        </div>
    );
}

const btnPrimaryStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 16px',
    borderRadius: 10,
    border: 'none',
    background: '#0f172a',
    color: '#ffffff',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
};

const btnSecondaryStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 16px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
};

const backdropStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 1200,
};

const modalCardStyle = {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 16,
    padding: 22,
    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
};

const modalHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
};

const closeBtnStyle = {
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

const errorBoxStyle = {
    padding: '10px 12px',
    borderRadius: 8,
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#991b1b',
    fontSize: 13.5,
    marginBottom: 12,
};
