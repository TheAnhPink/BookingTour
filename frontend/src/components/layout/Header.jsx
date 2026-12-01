import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { parseAuthError } from '../../api/auth/authApi';
import { useGioHang } from '../../hooks/useGioHang';
import { searchApi } from '../../api/searchApi';
import '../../styles/layout.css';

const LOAI_TOUR_ROUTE_MAP = {
  'tour trong nước': '/loai-tour/tour-trong-nuoc',
  'tour quốc tế': '/loai-tour/tour-quoc-te',
  'tour nghỉ dưỡng': '/loai-tour/tour-nghi-duong',
  'tour mạo hiểm': '/loai-tour/tour-mao-hiem',
  'tour văn hóa - di sản': '/loai-tour/tour-van-hoa-di-san',
  'tour sinh thái - khám phá': '/loai-tour/tour-sinh-thai-kham-pha',
  'tour hành hương - tâm linh': '/loai-tour/tour-hanh-huong-tam-linh',
};

const formatVND = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat('vi-VN').format(num) + ' đ';
};

const formatDealBadge = (deal) => {
  if (!deal) return 'Ưu đãi';
  if (deal.phanTramGiam != null && Number(deal.phanTramGiam) > 0) {
    return `Giảm ${deal.phanTramGiam}%`;
  }
  const tien = formatVND(deal.soTienGiam);
  if (tien) return `Giảm ${tien}`;
  return deal.maCode || 'Khuyến mãi';
};

function HeaderCartButton() {
  const { data: items = [] } = useGioHang();
  const count = Array.isArray(items) ? items.length : 0;

  return (
    <Link
      to="/cart"
      title="Giỏ hàng"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 38,
        height: 38,
        borderRadius: '50%',
        background: '#f1f5f9',
        color: '#0b1b2a',
        textDecoration: 'none',
      }}
    >
      <ShoppingCart size={18} strokeWidth={2.2} />
      {count > 0 && (
        <span
          style={{
            position: 'absolute',
            top: -3,
            right: -3,
            minWidth: 18,
            height: 18,
            padding: '0 4px',
            borderRadius: 999,
            background: '#dc2626',
            color: '#ffffff',
            fontSize: 11,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

function TabIcon({ type }) {
  if (type === 'star') {
    return (
      <svg className="tour-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }
  if (type === 'dots') {
    return (
      <svg className="tour-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="5" cy="12" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
      </svg>
    );
  }
  return (
    <svg className="tour-svg-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function formatShortTourName(rawName, fallbackDest = '') {
  const text = (rawName || '').trim();
  if (!text) return fallbackDest;

  const afterColon = text.includes(':')
    ? text.split(':').slice(1).join(':').trim()
    : text;

  const withoutDuration = afterColon
    .replace(/\s*\d+\s*(Ngày|Days?|Đêm|N\d+Đ).*$/i, '')
    .trim();

  return withoutDuration || afterColon || fallbackDest;
}

const OUR_TOURS_TABS = [
  {
    key: 'new',
    label: 'New Tours',
    iconType: 'star',
    destinations: [],
  },
  {
    key: 'North America',
    label: 'North America',
    iconType: 'globe',
    destinations: [
      'mỹ',
      'hoa kỳ',
      'canada',
      'alaska',
      'mexico',
      'north america',
      'usa',
      'united states',
    ],
  },
  {
    key: 'Europe',
    label: 'Europe',
    iconType: 'globe',
    destinations: [
      'ý',
      'pháp',
      'tây ban nha',
      'anh',
      'hy lạp',
      'thụy sĩ',
      'đức',
      'châu âu',
      'europe',
      'italy',
      'france',
      'spain',
    ],
  },
  {
    key: 'Australia',
    label: 'Australia',
    iconType: 'globe',
    destinations: ['úc', 'new zealand', 'australia', 'sydney', 'melbourne'],
  },
  {
    key: 'Africa',
    label: 'Africa',
    iconType: 'globe',
    destinations: [
      'nam phi',
      'ai cập',
      'kenya',
      'tanzania',
      'morocco',
      'châu phi',
      'africa',
    ],
  },
  {
    key: 'South America',
    label: 'South America',
    iconType: 'globe',
    destinations: [
      'peru',
      'brazil',
      'argentina',
      'chile',
      'nam mỹ',
      'south america',
    ],
  },
  {
    key: 'Asia',
    label: 'Asia',
    iconType: 'globe',
    destinations: [
      'nhật',
      'hàn',
      'việt nam',
      'thái lan',
      'trung quốc',
      'singapore',
      'đài loan',
      'châu á',
      'asia',
      'japan',
      'korea',
    ],
  },
  {
    key: 'all',
    label: 'View All Destinations',
    iconType: 'dots',
    destinations: [],
  },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, login, register, logout } = useAuth();

  const [showTopBar, setShowTopBar] = useState(true);

  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [authNotice, setAuthNotice] = useState(null);
  const [loginErrors, setLoginErrors] = useState({});
  const [regErrors, setRegErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regIdCard, setRegIdCard] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);

  const [activeTourTab, setActiveTourTab] = useState('new');
  const [toursFromDb, setToursFromDb] = useState([]);
  const [loadingTours, setLoadingTours] = useState(false);

  // Tìm kiếm + dropdown gợi ý trên Header
  const searchBoxRef = useRef(null);
  const searchInputRef = useRef(null);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestedDeals, setSuggestedDeals] = useState([]);
  const [suggestedTours, setSuggestedTours] = useState([]);
  const [suggestedLoaiTours, setSuggestedLoaiTours] = useState([]);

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

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestedDeals([]);
      setSuggestedTours([]);
      setSuggestedLoaiTours([]);
      setLoadingSuggestions(false);
      return;
    }

    let cancelled = false;
    setLoadingSuggestions(true);

    const timer = setTimeout(() => {
      searchApi
        .getSuggestions(trimmed, 5)
        .then((res) => {
          if (cancelled) return;
          const data = res?.data || {};
          setSuggestedDeals(Array.isArray(data.deals) ? data.deals : []);
          setSuggestedTours(Array.isArray(data.tours) ? data.tours : []);
          setSuggestedLoaiTours(Array.isArray(data.loaiTours) ? data.loaiTours : []);
        })
        .catch(() => {
          if (cancelled) return;
          setSuggestedDeals([]);
          setSuggestedTours([]);
          setSuggestedLoaiTours([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingSuggestions(false);
        });
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    setLoadingTours(true);
    fetch(`${baseUrl}/api/tour`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.content || [];
        setToursFromDb(list);
      })
      .catch(() => {
        if (active) setToursFromDb([]);
      })
      .finally(() => {
        if (active) setLoadingTours(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const currentTourTabObj = useMemo(
    () => OUR_TOURS_TABS.find((item) => item.key === activeTourTab) || OUR_TOURS_TABS[0],
    [activeTourTab]
  );

  const displayedTourItems = useMemo(() => {
    const validTours = toursFromDb.filter(
      (tour) => typeof tour.diemDen === 'string' && tour.diemDen.trim() !== ''
    );

    if (currentTourTabObj.key === 'new') {
      return [...validTours]
        .sort((a, b) => (b.maTour ?? b.id ?? 0) - (a.maTour ?? a.id ?? 0))
        .slice(0, 8)
        .map((tour) => ({
          id: tour.maTour ?? tour.id,
          label: formatShortTourName(tour.tenTour, tour.diemDen.trim()),
          subLabel: tour.diemDen.trim(),
          to: `/tour/${tour.maTour ?? tour.id}`,
        }));
    }

    if (currentTourTabObj.key === 'all') {
      const uniqueDestinations = Array.from(
        new Set(validTours.map((tour) => tour.diemDen.trim()))
      );
      return uniqueDestinations.map((dest) => ({
        id: dest,
        label: formatShortTourName(dest, dest),
        subLabel: '',
        to: `/find-your-tour?destination=${encodeURIComponent(dest)}`,
      }));
    }

    const matched = validTours.filter((tour) => {
      const destLower = tour.diemDen.trim().toLowerCase();
      return currentTourTabObj.destinations.some((item) => destLower.includes(item));
    });

    return matched.slice(0, 8).map((tour) => ({
      id: tour.maTour ?? tour.id,
      label: formatShortTourName(tour.tenTour, tour.diemDen.trim()),
      subLabel: tour.diemDen.trim(),
      to: `/tour/${tour.maTour ?? tour.id}`,
    }));
  }, [toursFromDb, currentTourTabObj]);

  function handleSelectDeal(deal) {
    setDropdownOpen(false);
    const id = deal?.maKhuyenMai;
    navigate(
      id
        ? `/deals?maKhuyenMai=${id}`
        : `/deals?q=${encodeURIComponent(searchQuery.trim())}`
    );
  }

  function handleSelectTour(tour) {
    setDropdownOpen(false);
    navigate(`/tour/${tour.maTour}`);
  }

  function handleSelectLoaiTour(lt) {
    const ten = (lt?.tenLoai || lt?.tenLoaiTour || '').trim();
    const route = LOAI_TOUR_ROUTE_MAP[ten.toLowerCase()];
    setDropdownOpen(false);
    if (route) {
      navigate(route);
    } else {
      navigate(`/find-your-tour?loaiTour=${encodeURIComponent(ten)}`);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setDropdownOpen(false);
    navigate(`/find-your-tour?tenTim=${encodeURIComponent(trimmed)}`);
  }

  const pendingRedirectRef = useRef(null);

  useEffect(() => {
    const handleOpenAuthEvent = (e) => {
      pendingRedirectRef.current = e?.detail?.redirectTo || null;
      openAuthModal(e?.detail?.tab || 'login');
    };
    window.addEventListener('open-auth-modal', handleOpenAuthEvent);
    return () => window.removeEventListener('open-auth-modal', handleOpenAuthEvent);
  }, []);

  function openAuthModal(tab = 'login') {
    setAuthNotice(null);
    setLoginErrors({});
    setRegErrors({});
    setAuthTab(tab);
    setAuthOpen(true);
  }

  function switchAuthTab(tab) {
    setAuthNotice(null);
    setLoginErrors({});
    setRegErrors({});
    setAuthTab(tab);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setAuthNotice(null);
    setLoginErrors({});

    try {
      const loggedInUser = await login(loginEmail.trim(), loginPassword);
      setLoginPassword('');
      setAuthOpen(false);

      const redirectTarget = pendingRedirectRef.current;
      pendingRedirectRef.current = null;

      if (redirectTarget) {
        navigate(redirectTarget);
      } else if (loggedInUser?.vaiTro === 'QUAN_TRI_VIEN') {
        navigate('/admin');
      }
    } catch (err) {
      const parsed = parseAuthError(err, 'Đăng nhập thất bại.');
      setLoginErrors(parsed.fieldErrors);
      setAuthNotice({
        type: 'error',
        text: parsed.message,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    if (regPassword && regPassword !== regConfirm) {
      setRegErrors({ regConfirm: 'Mật khẩu nhập lại không khớp.' });
      setAuthNotice({
        type: 'error',
        text: 'Mật khẩu nhập lại không khớp.',
      });
      return;
    }

    setSubmitting(true);
    setAuthNotice(null);
    setRegErrors({});

    try {
      await register({
        hoTen: regName.trim(),
        email: regEmail.trim(),
        soDienThoai: regPhone.trim(),
        ngaySinh: regDob || null,
        cccdHoChieu: regIdCard.trim().toUpperCase(),
        matKhau: regPassword,
      });

      setLoginEmail(regEmail.trim());
      setLoginPassword('');
      setRegName('');
      setRegEmail('');
      setRegPhone('');
      setRegDob('');
      setRegIdCard('');
      setRegPassword('');
      setRegConfirm('');

      setAuthTab('login');
      setAuthNotice({
        type: 'success',
        text: 'Đăng ký thành công! Bạn có thể đăng nhập ngay.',
      });
    } catch (err) {
      const parsed = parseAuthError(err, 'Đăng ký thất bại.');
      setRegErrors(parsed.fieldErrors);
      setAuthNotice({
        type: 'error',
        text: parsed.message,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogoutClick() {
    await logout();
    navigate('/');
  }

  const trimmedSearch = searchQuery.trim();
  const hasSearchResults =
    suggestedDeals.length > 0 ||
    suggestedTours.length > 0 ||
    suggestedLoaiTours.length > 0;

  return (
    <header className="header">
      <div className={`top-bar ${showTopBar ? 'show' : 'hide'}`}>
        <div className="container top-bar-inner">
          <div className="top-bar-right">
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span>
                  Xin chào, <strong>{user.hoTen}</strong>
                </span>
                <button
                  type="button"
                  className="login-link"
                  onClick={handleLogoutClick}
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="login-link"
                onClick={() => openAuthModal('login')}
              >
                Log In / Sign Up
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container header-inner">
        <Link to="/" className="logo">
          Collette
        </Link>

        <nav className="nav">
          <div
            className="nav-dropdown"
            onMouseLeave={() => setActiveTourTab('new')}
          >
            <Link to="/find-your-tour" className="nav-link">
              Our Tours ▾
            </Link>
            <div className="mega-menu our-tours-menu">
              <div className="mega-sidebar">
                {OUR_TOURS_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`mega-sidebar-item ${activeTourTab === tab.key ? 'active' : ''}`}
                    onMouseEnter={() => setActiveTourTab(tab.key)}
                    onClick={() => setActiveTourTab(tab.key)}
                  >
                    <span className="mega-sidebar-item__left">
                      <TabIcon type={tab.iconType} />
                      <span>{tab.label}</span>
                    </span>
                    <span className="mega-sidebar-arrow">›</span>
                  </button>
                ))}
              </div>

              <div className="mega-content">
                <div className="mega-content-header">
                  <div>
                    <h3>{currentTourTabObj.label}</h3>
                  </div>
                  <div className="mega-actions">
                    <Link to="/why-collette" className="btn-learn-more">
                      Learn More
                    </Link>
                    <Link
                      to={
                        currentTourTabObj.key === 'new' || currentTourTabObj.key === 'all'
                          ? '/find-your-tour'
                          : `/find-your-tour?destination=${encodeURIComponent(currentTourTabObj.key)}`
                      }
                      className="btn-view-all"
                    >
                      View All Tours
                    </Link>
                  </div>
                </div>

                {loadingTours ? (
                  <p className="mega-empty-msg">Đang tải danh sách tour...</p>
                ) : displayedTourItems.length > 0 ? (
                  <ul className="mega-list mega-list--tours">
                    {displayedTourItems.map((item) => (
                      <li key={item.id} className="mega-tour-item">
                        <Link to={item.to} className="mega-tour-link">
                          <span className="mega-tour-title">{item.label}</span>
                          {item.subLabel && (
                            <span className="mega-tour-sub">{item.subLabel}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mega-empty-msg">
                    Chưa có tour nào trong cơ sở dữ liệu cho mục này.
                  </p>
                )}
              </div>
            </div>
          </div>

          <Link to="/insight" className="nav-link">Insight</Link>

          <div className="nav-dropdown">
            <a href="#" className="nav-link">Ways to Travel ▾</a>
            <div className="mega-menu">
              <div className="mega-sidebar">
                <a href="#" className="mega-sidebar-item active">
                  <span>Ways to Travel</span>
                  <span className="mega-sidebar-arrow">›</span>
                </a>
              </div>
              <div className="mega-content">
                <div className="mega-content-header">
                  <h3>Ways to Travel</h3>
                </div>
                <ul className="mega-list mega-list-two-cols">
                  <li><Link to="/travel-styles/classic-tours">Classic</Link></li>
                  <li><Link to="/travel-styles/spotlight-tours">Spotlights</Link></li>
                  <li><Link to="/travel-styles/cruise-tours">Cruising</Link></li>
                  <li><Link to="/travel-styles/faith-based-travel">Faith</Link></li>
                  <li><Link to="/travel-styles/solo-travel-tours">Solo Traveler</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="nav-dropdown">
            <a href="#" className="nav-link">Why Collette ▾</a>
            <div className="mega-menu why-collette-menu">
              <div className="mega-sidebar">
                <Link to="/why-collette" className="mega-sidebar-item active">
                  <span>Why Collette</span>
                  <span className="mega-sidebar-arrow">›</span>
                </Link>
                <Link to="/why-collette/our-values" className="mega-sidebar-item">
                  <span>Our Values</span>
                  <span className="mega-sidebar-arrow">›</span>
                </Link>
                <Link to="/why-collette/sustainable-travel" className="mega-sidebar-item">
                  <span>Sustainable Travel</span>
                  <span className="mega-sidebar-arrow">›</span>
                </Link>
              </div>
              <div className="mega-content">
                <div className="mega-content-header">
                  <h3>Why Collette</h3>
                  <div className="mega-actions">
                    <Link to="/why-collette" className="btn-learn-more">
                      Learn More
                    </Link>
                  </div>
                </div>
                <ul className="mega-list single-col">
                  <li><Link to="/why-collette">The Collette Difference</Link></li>
                  <li><Link to="/why-collette/our-values">Our Values</Link></li>
                  <li><Link to="/why-collette/sustainable-travel">Sustainable Travel</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <Link className="nav-link" to="/deals">Deals</Link>
          {isAdmin && (
            <Link className="nav-link" to="/admin">Quản trị</Link>
          )}
        </nav>

        <div className="header-actions">
          <div className="header-phone">
            <span>📞 0964158631</span>
            <small>or call your travel advisor</small>
          </div>

          <div ref={searchBoxRef} className="hdr-search-box">
            {searchExpanded ? (
              <form className="hdr-search-form" onSubmit={handleSearchSubmit} role="search">
                <Search size={16} className="hdr-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="hdr-search-input"
                  placeholder="Tìm deal, tour, loại tour..."
                  value={searchQuery}
                  onFocus={() => {
                    if (trimmedSearch) setDropdownOpen(true);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    setDropdownOpen(val.trim().length > 0);
                  }}
                />
                <button
                  type="button"
                  className="hdr-search-clear"
                  aria-label="Xóa hoặc đóng tìm kiếm"
                  onClick={() => {
                    if (searchQuery) {
                      setSearchQuery('');
                      setSuggestedDeals([]);
                      setSuggestedTours([]);
                      setSuggestedLoaiTours([]);
                      setDropdownOpen(false);
                    } else {
                      setSearchExpanded(false);
                      setDropdownOpen(false);
                    }
                  }}
                >
                  <X size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="btn-search"
                aria-label="Mở tìm kiếm"
                onClick={() => {
                  setSearchExpanded(true);
                  setTimeout(() => searchInputRef.current?.focus(), 0);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0b1b2a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
            )}

            {searchExpanded && dropdownOpen && trimmedSearch.length > 0 && (
              <div className="hdr-search-dropdown">
                {loadingSuggestions ? (
                  <div className="hdr-search-empty">Đang tìm gợi ý...</div>
                ) : (
                  <>
                    {suggestedDeals.length > 0 && (
                      <div className="hdr-search-section">
                        <div className="hdr-search-heading">Deals</div>
                        {suggestedDeals.map((deal, idx) => (
                          <button
                            key={deal.maKhuyenMai ?? idx}
                            type="button"
                            className="hdr-search-item hdr-search-item--deal"
                            onClick={() => handleSelectDeal(deal)}
                          >
                            <div className="hdr-search-title">
                              {deal.tenKhuyenMai || 'Ưu đãi tour'}
                            </div>
                            <div className="hdr-search-sub hdr-search-sub--deal">
                              {formatDealBadge(deal)}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {suggestedTours.length > 0 && (
                      <div className="hdr-search-section">
                        <div className="hdr-search-heading">Tours</div>
                        {suggestedTours.map((tour) => {
                          const priceText = formatVND(tour.giaNguoiLon);
                          return (
                            <button
                              key={tour.maTour}
                              type="button"
                              className="hdr-search-item hdr-search-item--tour"
                              onClick={() => handleSelectTour(tour)}
                            >
                              <div className="hdr-search-title">{tour.tenTour}</div>
                              <div className="hdr-search-sub">
                                {priceText && (
                                  <span className="hdr-search-price">{priceText}</span>
                                )}
                                {tour.diemDen && <span>{tour.diemDen}</span>}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {suggestedLoaiTours.length > 0 && (
                      <div className="hdr-search-section">
                        <div className="hdr-search-heading">Loại tour</div>
                        {suggestedLoaiTours.map((lt, idx) => {
                          const ten = lt.tenLoai || lt.tenLoaiTour;
                          return (
                            <button
                              key={lt.maLoaiTour ?? idx}
                              type="button"
                              className="hdr-search-item hdr-search-item--loai"
                              onClick={() => handleSelectLoaiTour(lt)}
                            >
                              <div className="hdr-search-title">{ten}</div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {!hasSearchResults && (
                      <div className="hdr-search-empty">
                        Không tìm thấy kết quả cho &ldquo;{trimmedSearch}&rdquo;
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <HeaderCartButton />
          <Link
            to="/account"
            title="Tài khoản"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: '#f1f5f9',
              color: '#0b1b2a',
              textDecoration: 'none',
            }}
          >
            <User size={18} strokeWidth={2.2} />
          </Link>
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

            <div className="auth-modal-body">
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
                    <label className="auth-modal-label">Email hoặc số điện thoại</label>
                    <input
                      type="text"
                      className={`auth-modal-input ${loginErrors.dinhDanh ? 'auth-modal-input--error' : ''}`}
                      placeholder="example@email.com hoặc 0901234567"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginErrors.dinhDanh) setLoginErrors((prev) => ({ ...prev, dinhDanh: '' }));
                      }}
                    />
                    {loginErrors.dinhDanh && (
                      <div className="auth-modal-error">{loginErrors.dinhDanh}</div>
                    )}
                  </div>

                  <div className="auth-modal-field auth-modal-field--last">
                    <label className="auth-modal-label">Mật khẩu</label>
                    <div className="auth-modal-input-wrap">
                      <input
                        type={showLoginPw ? 'text' : 'password'}
                        className={`auth-modal-input auth-modal-input--pw ${loginErrors.matKhau ? 'auth-modal-input--error' : ''}`}
                        placeholder="Nhập mật khẩu"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (loginErrors.matKhau) setLoginErrors((prev) => ({ ...prev, matKhau: '' }));
                        }}
                      />
                      <button
                        type="button"
                        className="auth-modal-toggle-pw"
                        onClick={() => setShowLoginPw((prev) => !prev)}
                      >
                        {showLoginPw ? 'Ẩn' : 'Hiện'}
                      </button>
                    </div>
                    {loginErrors.matKhau && (
                      <div className="auth-modal-error">{loginErrors.matKhau}</div>
                    )}
                  </div>

                  <button type="submit" className="auth-modal-submit" disabled={submitting}>
                    {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} noValidate>
                  <div className="auth-modal-field">
                    <label className="auth-modal-label">Họ và tên</label>
                    <input
                      type="text"
                      className={`auth-modal-input ${regErrors.hoTen ? 'auth-modal-input--error' : ''}`}
                      placeholder="Nguyễn Văn A"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        if (regErrors.hoTen) setRegErrors((prev) => ({ ...prev, hoTen: '' }));
                      }}
                    />
                    {regErrors.hoTen && (
                      <div className="auth-modal-error">{regErrors.hoTen}</div>
                    )}
                  </div>

                  <div className="auth-modal-field">
                    <label className="auth-modal-label">Email</label>
                    <input
                      type="email"
                      className={`auth-modal-input ${regErrors.email ? 'auth-modal-input--error' : ''}`}
                      placeholder="example@email.com"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (regErrors.email) setRegErrors((prev) => ({ ...prev, email: '' }));
                      }}
                    />
                    {regErrors.email && (
                      <div className="auth-modal-error">{regErrors.email}</div>
                    )}
                  </div>

                  <div className="auth-modal-field">
                    <label className="auth-modal-label">Số điện thoại</label>
                    <input
                      type="text"
                      className={`auth-modal-input ${regErrors.soDienThoai ? 'auth-modal-input--error' : ''}`}
                      placeholder="0901234567"
                      value={regPhone}
                      onChange={(e) => {
                        setRegPhone(e.target.value);
                        if (regErrors.soDienThoai) setRegErrors((prev) => ({ ...prev, soDienThoai: '' }));
                      }}
                    />
                    {regErrors.soDienThoai && (
                      <div className="auth-modal-error">{regErrors.soDienThoai}</div>
                    )}
                  </div>

                  <div className="auth-modal-field">
                    <label className="auth-modal-label">Ngày sinh (từ 18 tuổi)</label>
                    <input
                      type="date"
                      className={`auth-modal-input ${regErrors.ngaySinh ? 'auth-modal-input--error' : ''}`}
                      value={regDob}
                      onChange={(e) => {
                        setRegDob(e.target.value);
                        if (regErrors.ngaySinh) setRegErrors((prev) => ({ ...prev, ngaySinh: '' }));
                      }}
                    />
                    {regErrors.ngaySinh && (
                      <div className="auth-modal-error">{regErrors.ngaySinh}</div>
                    )}
                  </div>

                  <div className="auth-modal-field">
                    <label className="auth-modal-label">CCCD / Hộ chiếu</label>
                    <input
                      type="text"
                      className={`auth-modal-input ${regErrors.cccdHoChieu ? 'auth-modal-input--error' : ''}`}
                      placeholder="012345678901 hoặc B1234567"
                      value={regIdCard}
                      onChange={(e) => {
                        setRegIdCard(e.target.value);
                        if (regErrors.cccdHoChieu) setRegErrors((prev) => ({ ...prev, cccdHoChieu: '' }));
                      }}
                    />
                    {regErrors.cccdHoChieu && (
                      <div className="auth-modal-error">{regErrors.cccdHoChieu}</div>
                    )}
                  </div>

                  <div className="auth-modal-field">
                    <label className="auth-modal-label">Mật khẩu (tối thiểu 8 ký tự)</label>
                    <div className="auth-modal-input-wrap">
                      <input
                        type={showRegPw ? 'text' : 'password'}
                        className={`auth-modal-input auth-modal-input--pw ${regErrors.matKhau ? 'auth-modal-input--error' : ''}`}
                        placeholder="Tạo mật khẩu"
                        value={regPassword}
                        onChange={(e) => {
                          setRegPassword(e.target.value);
                          if (regErrors.matKhau) setRegErrors((prev) => ({ ...prev, matKhau: '' }));
                        }}
                      />
                      <button
                        type="button"
                        className="auth-modal-toggle-pw"
                        onClick={() => setShowRegPw((prev) => !prev)}
                      >
                        {showRegPw ? 'Ẩn' : 'Hiện'}
                      </button>
                    </div>
                    {regErrors.matKhau && (
                      <div className="auth-modal-error">{regErrors.matKhau}</div>
                    )}
                  </div>

                  <div className="auth-modal-field auth-modal-field--last">
                    <label className="auth-modal-label">Nhập lại mật khẩu</label>
                    <input
                      type="password"
                      className={`auth-modal-input ${regErrors.regConfirm ? 'auth-modal-input--error' : ''}`}
                      placeholder="Nhập lại mật khẩu"
                      value={regConfirm}
                      onChange={(e) => {
                        setRegConfirm(e.target.value);
                        if (regErrors.regConfirm) setRegErrors((prev) => ({ ...prev, regConfirm: '' }));
                      }}
                    />
                    {regErrors.regConfirm && (
                      <div className="auth-modal-error">{regErrors.regConfirm}</div>
                    )}
                  </div>

                  <button type="submit" className="auth-modal-submit" disabled={submitting}>
                    {submitting ? 'Đang đăng ký...' : 'Đăng ký'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}