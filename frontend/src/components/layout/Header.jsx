import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/layout.css';

export default function Header() {
    const [showTopBar, setShowTopBar] = useState(true);

    const [authOpen, setAuthOpen] = useState(false);
    const [authTab, setAuthTab] = useState('login');
    const [authNotice, setAuthNotice] = useState(null);

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPw, setShowLoginPw] = useState(false);

    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regConfirm, setRegConfirm] = useState('');
    const [showRegPw, setShowRegPw] = useState(false);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY < lastScrollY && currentScrollY < 150) {
                setShowTopBar(true);
            } else if (currentScrollY > lastScrollY) {
                setShowTopBar(false);
            }

            lastScrollY = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (!authOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setAuthOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [authOpen]);

    function openAuthModal(tab = 'login') {
        setAuthNotice(null);
        setAuthTab(tab);
        setAuthOpen(true);
    }

    function switchAuthTab(tab) {
        setAuthNotice(null);
        setAuthTab(tab);
    }

    function handleLoginSubmit(e) {
        e.preventDefault();
        if (!loginEmail.trim() || !loginPassword) {
            setAuthNotice({
                type: 'error',
                text: 'Vui lòng nhập email/tên đăng nhập và mật khẩu.',
            });
            return;
        }
        setAuthNotice({
            type: 'success',
            text: 'Xem trước giao diện: form đăng nhập đã hợp lệ.',
        });
    }

    function handleRegisterSubmit(e) {
        e.preventDefault();
        if (!regName.trim() || !regEmail.trim() || !regPassword) {
            setAuthNotice({
                type: 'error',
                text: 'Vui lòng điền đầy đủ họ tên, email và mật khẩu.',
            });
            return;
        }
        if (regPassword.length < 6) {
            setAuthNotice({
                type: 'error',
                text: 'Mật khẩu phải có ít nhất 6 ký tự.',
            });
            return;
        }
        if (regPassword !== regConfirm) {
            setAuthNotice({
                type: 'error',
                text: 'Mật khẩu nhập lại không khớp.',
            });
            return;
        }
        setAuthNotice({
            type: 'success',
            text: 'Xem trước giao diện: form đăng ký đã hợp lệ.',
        });
    }

    return (
        <header className="header">
            <div className={`top-bar ${showTopBar ? 'show' : 'hide'}`}>
                <div className="container top-bar-inner">
                    <div className="top-bar-right">
                        <button
                            type="button"
                            className="login-link"
                            onClick={() => openAuthModal('login')}
                        >
                            Log In / Sign Up
                        </button>
                        <div className="language-selector">
                            <span>🇺🇸</span> US <span>›</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container header-inner">
                <Link to="/" className="logo">
                    Collette
                </Link>

                <nav className="nav">
                    <div className="nav-dropdown">
                        <a href="#" className="nav-link">Our Tours ▾</a>
                        <div className="mega-menu">
                            <div className="mega-sidebar">
                                <a href="#" className="mega-sidebar-item active">⭐ New Tours ›</a>
                                <a href="#" className="mega-sidebar-item">🌎 North America ›</a>
                                <a href="#" className="mega-sidebar-item">🌍 Europe ›</a>
                                <a href="#" className="mega-sidebar-item">🌏 Asia ›</a>
                                <a href="#" className="mega-sidebar-item">⋯ View All Destinations ›</a>
                            </div>
                            <div className="mega-content">
                                <div className="mega-content-header">
                                    <h3>New Tours</h3>
                                    <div className="mega-actions">
                                        <button type="button" className="btn-learn-more">Learn More</button>
                                        <Link to="/find-your-tour" className="btn-view-all" style={{ textDecoration: 'none', display: 'inline-block' }}>
                                            View All Tours
                                        </Link>
                                    </div>
                                </div>
                                <ul className="mega-list">
                                    <li><a href="#">Africa</a></li>
                                    <li><a href="#">Antarctica</a></li>
                                    <li><a href="#">Asia</a></li>
                                    <li><a href="#">Europe</a></li>
                                    <li><a href="#">North America</a></li>
                                    <li><a href="#">South America</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <a href="#" className="nav-link">Destinations</a>

                    <div className="nav-dropdown">
                        <a href="#" className="nav-link">Ways to Travel ▾</a>
                        <div className="mega-menu">
                            <div className="mega-sidebar">
                                <a href="#" className="mega-sidebar-item active">Ways to Travel <span>›</span></a>
                            </div>
                            <div className="mega-content">
                                <div className="mega-content-header">
                                    <h3>Ways to Travel</h3>
                                </div>
                                <ul className="mega-list mega-list-two-cols">
                                    <li><Link to="/travel-styles/classic-tours">Classic</Link></li>
                                    <li><Link to="/travel-styles/small-group-tours">Small Group Explorations</Link></li>
                                    <li><Link to="/travel-styles/spotlight-tours">Spotlights</Link></li>
                                    <li><Link to="/travel-styles/cruise-tours">Cruising</Link></li>
                                    <li><Link to="/travel-styles/faith-based-travel">Faith</Link></li>
                                    <li><Link to="/travel-styles/private-group-tours">Private</Link></li>
                                    <li><Link to="/travel-styles/solo-travel-tours">Solo Traveler</Link></li>
                                    <li><Link to="/travel-styles/multigenerational-travel">Multigenerational Travel</Link></li>
                                    <li><a href="#">Back to Back Tours</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="nav-dropdown">
                        <a href="#" className="nav-link">Why Collette ▾</a>
                        <div className="mega-menu">
                            <div className="mega-sidebar">
                                <Link to="/why-collette" className="mega-sidebar-item active">Why Collette <span>›</span></Link>
                                <Link to="/why-collette/our-values" className="mega-sidebar-item">Our Values <span>›</span></Link>
                                <Link to="/why-collette/sustainable-travel" className="mega-sidebar-item">Sustainable Travel <span>›</span></Link>
                                <Link to="/why-collette/travel-company-history" className="mega-sidebar-item">Travel Company History <span>›</span></Link>
                            </div>
                            <div className="mega-content">
                                <div className="mega-content-header">
                                    <h3>Why Collette</h3>
                                    <div className="mega-actions">
                                        <Link to="/why-collette" className="btn-learn-more" style={{ textDecoration: 'none', display: 'inline-block' }}>
                                            Learn More
                                        </Link>
                                    </div>
                                </div>
                                <ul className="mega-list single-col">
                                    <li><Link to="/why-collette">The Collette Difference</Link></li>
                                    <li><Link to="/why-collette/our-values">Our Values</Link></li>
                                    <li><Link to="/why-collette/sustainable-travel">Sustainable Travel</Link></li>
                                    <li><Link to="/why-collette/travel-company-history">Travel Company History</Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="nav-dropdown">
                        <a href="#" className="nav-link">Travel Planning ▾</a>
                        <div className="mega-menu">
                            <div className="mega-sidebar">
                                <a href="#" className="mega-sidebar-item active">Travel Planning <span>›</span></a>
                                <a href="#" className="mega-sidebar-item">Destination Inspiration <span>›</span></a>
                                <a href="#" className="mega-sidebar-item">Eat Drink Travel <span>›</span></a>
                                <a href="#" className="mega-sidebar-item">Helpful Links <span>›</span></a>
                            </div>
                            <div className="mega-content">
                                <div className="mega-content-header">
                                    <h3>Travel Planning</h3>
                                </div>
                                <ul className="mega-list single-col">
                                    <li><a href="#">Benefits of Low Season</a></li>
                                    <li><a href="#">Collette Passport Club</a></li>
                                    <li><a href="#">Sedan Service</a></li>
                                    <li><a href="#">Travel Blog</a></li>
                                    <li><a href="#">Travel Protection</a></li>
                                    <li><a href="#">Virtual Events</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <Link className="nav-link" to="/deals">Deals</Link>
                </nav>

                <div className="header-actions">
                    <div className="header-phone">
                        <span>📞 0816969671</span>
                        <small>or call your travel advisor</small>
                    </div>
                    <a href="#" className="btn-search">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0b1b2a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </a>
                </div>
            </div>

            {authOpen && (
                <div className="auth-modal-backdrop" onClick={() => setAuthOpen(false)}>
                    <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="auth-modal-header">
                            <div>
                                <h3 className="auth-modal-title">
                                    {authTab === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}
                                </h3>
                                <p className="auth-modal-subtitle">
                                    {authTab === 'login'
                                        ? 'Chào mừng bạn trở lại'
                                        : 'Tạo tài khoản mới để đặt tour'}
                                </p>
                            </div>
                            <button
                                type="button"
                                className="auth-modal-close"
                                onClick={() => setAuthOpen(false)}
                                aria-label="Đóng"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="auth-modal-tabs">
                            <button
                                type="button"
                                className={`auth-modal-tab ${authTab === 'login' ? 'is-active' : ''}`}
                                onClick={() => switchAuthTab('login')}
                            >
                                Đăng nhập
                            </button>
                            <button
                                type="button"
                                className={`auth-modal-tab ${authTab === 'register' ? 'is-active' : ''}`}
                                onClick={() => switchAuthTab('register')}
                            >
                                Đăng ký
                            </button>
                        </div>

                        {authNotice && (
                            <div
                                className={`auth-modal-alert ${
                                    authNotice.type === 'error'
                                        ? 'auth-modal-alert--error'
                                        : 'auth-modal-alert--success'
                                }`}
                            >
                                {authNotice.text}
                            </div>
                        )}

                        {authTab === 'login' ? (
                            <form onSubmit={handleLoginSubmit} noValidate>
                                <div className="auth-modal-field">
                                    <label className="auth-modal-label">Email hoặc tên đăng nhập</label>
                                    <input
                                        type="text"
                                        className="auth-modal-input"
                                        placeholder="example@email.com"
                                        value={loginEmail}
                                        onChange={(e) => setLoginEmail(e.target.value)}
                                    />
                                </div>

                                <div className="auth-modal-field auth-modal-field--last">
                                    <label className="auth-modal-label">Mật khẩu</label>
                                    <div className="auth-modal-input-wrap">
                                        <input
                                            type={showLoginPw ? 'text' : 'password'}
                                            className="auth-modal-input auth-modal-input--pw"
                                            placeholder="Nhập mật khẩu"
                                            value={loginPassword}
                                            onChange={(e) => setLoginPassword(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className="auth-modal-toggle-pw"
                                            onClick={() => setShowLoginPw((prev) => !prev)}
                                        >
                                            {showLoginPw ? 'Ẩn' : 'Hiện'}
                                        </button>
                                    </div>
                                </div>

                                <button type="submit" className="auth-modal-submit">
                                    Đăng nhập
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegisterSubmit} noValidate>
                                <div className="auth-modal-field">
                                    <label className="auth-modal-label">Họ và tên</label>
                                    <input
                                        type="text"
                                        className="auth-modal-input"
                                        placeholder="Nguyễn Văn A"
                                        value={regName}
                                        onChange={(e) => setRegName(e.target.value)}
                                    />
                                </div>

                                <div className="auth-modal-field">
                                    <label className="auth-modal-label">Email</label>
                                    <input
                                        type="email"
                                        className="auth-modal-input"
                                        placeholder="example@email.com"
                                        value={regEmail}
                                        onChange={(e) => setRegEmail(e.target.value)}
                                    />
                                </div>

                                <div className="auth-modal-field">
                                    <label className="auth-modal-label">Mật khẩu (tối thiểu 6 ký tự)</label>
                                    <div className="auth-modal-input-wrap">
                                        <input
                                            type={showRegPw ? 'text' : 'password'}
                                            className="auth-modal-input auth-modal-input--pw"
                                            placeholder="Tạo mật khẩu"
                                            value={regPassword}
                                            onChange={(e) => setRegPassword(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className="auth-modal-toggle-pw"
                                            onClick={() => setShowRegPw((prev) => !prev)}
                                        >
                                            {showRegPw ? 'Ẩn' : 'Hiện'}
                                        </button>
                                    </div>
                                </div>

                                <div className="auth-modal-field auth-modal-field--last">
                                    <label className="auth-modal-label">Nhập lại mật khẩu</label>
                                    <input
                                        type="password"
                                        className="auth-modal-input"
                                        placeholder="Nhập lại mật khẩu"
                                        value={regConfirm}
                                        onChange={(e) => setRegConfirm(e.target.value)}
                                    />
                                </div>

                                <button type="submit" className="auth-modal-submit">
                                    Đăng ký
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}