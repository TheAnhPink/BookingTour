import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
    ShieldCheck,
    LayoutDashboard,
    Map,
    ClipboardList,
    Tag,
    Users,
    ArrowLeft,
    UserCircle,
    LogOut,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import './adminLayout.css';

export default function AdminLayout() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <Link to="/admin" className="admin-logo">
                        <ShieldCheck size={22} strokeWidth={2} />
                        <span>Quản Trị WWWTravel</span>
                    </Link>
                </div>
                <nav className="sidebar-nav">
                    <NavLink to="/admin" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <LayoutDashboard size={18} strokeWidth={1.9} />
                        <span>Tổng quan</span>
                    </NavLink>
                    <NavLink to="/admin/tours" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <Map size={18} strokeWidth={1.9} />
                        <span>Quản lý Tour</span>
                    </NavLink>
                    <NavLink to="/admin/orders" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <ClipboardList size={18} strokeWidth={1.9} />
                        <span>Quản lý Đơn hàng</span>
                    </NavLink>
                    <NavLink to="/admin/promotions" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <Tag size={18} strokeWidth={1.9} />
                        <span>Quản lý Khuyến mãi</span>
                    </NavLink>
                    <NavLink to="/admin/users" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                        <Users size={18} strokeWidth={1.9} />
                        <span>Quản lý Tài khoản</span>
                    </NavLink>
                </nav>
                <div style={{ padding: '16px 20px', marginTop: 'auto', borderTop: '1px solid #334155' }}>
                    <Link
                        to="/"
                        style={{
                            color: '#94a3b8',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px',
                        }}
                    >
                        <ArrowLeft size={16} strokeWidth={1.9} />
                        <span>Về trang chủ</span>
                    </Link>
                </div>
            </aside>

            {/* Nội dung chính */}
            <div className="admin-main">
                <header className="admin-topbar">
                    <h3>Hệ thống Quản trị Tour</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#1e293b' }}>
                            <UserCircle size={19} strokeWidth={1.9} />
                            <span>{user?.hoTen || 'Quản trị viên'}</span>
                        </span>
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '6px 12px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                background: '#ffffff',
                                color: '#334155',
                                fontSize: '13.5px',
                                fontWeight: 500,
                            }}
                        >
                            <LogOut size={15} strokeWidth={1.9} />
                            <span>Đăng xuất</span>
                        </button>
                    </div>
                </header>
                <div className="admin-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
