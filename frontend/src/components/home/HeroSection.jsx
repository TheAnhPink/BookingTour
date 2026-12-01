import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import { tourApi } from '../../api/tour/tourApi';
import './../../styles/home.css';

const RANDOM_HERO_IMAGES = [
  'https://images.unsplash.com/photo-1549421255-70663d14bc16?auto=format&fit=crop&w=2000&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2000&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=80',
];

function extractBannerImages(data) {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data
      .map((item) => (typeof item === 'string' ? item : item?.imageUrl || item?.url))
      .filter(Boolean);
  }
  const single = data?.imageUrl || data?.url;
  return single ? [single] : [];
}

const formatVND = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat('vi-VN').format(num) + ' đ';
};

export default function HeroSection() {
  const { data } = useFetch(homeApi.getBanner);
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [tours, setTours] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchContainerRef = useRef(null);

  const imagePool = useMemo(() => {
    const apiImages = extractBannerImages(data);
    return Array.from(new Set([...apiImages, ...RANDOM_HERO_IMAGES]));
  }, [data]);

  const [bgImage, setBgImage] = useState(RANDOM_HERO_IMAGES[0]);

  useEffect(() => {
    if (imagePool.length === 0) return;
    const randomIndex = Math.floor(Math.random() * imagePool.length);
    setBgImage(imagePool[randomIndex]);
  }, [imagePool]);

  // Tải danh sách tour để lọc theo tên tour và điểm đến
  useEffect(() => {
    let active = true;
    tourApi
      .getTours({ trang: 0, size: 200 })
      .then((res) => {
        if (!active) return;
        const payload = res?.data || {};
        const list = Array.isArray(payload.content)
          ? payload.content
          : Array.isArray(payload)
            ? payload
            : [];
        setTours(list);
      })
      .catch(() => {
        if (active) setTours([]);
      });

    return () => {
      active = false;
    };
  }, []);

  // Đóng dropdown khi click ra ngoài vùng tìm kiếm
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = query.trim();
  const kw = trimmed.toLowerCase();

  // Chỉ tìm theo tên tour (tenTour) và điểm đến (diemDen)
  const matchedTours = useMemo(() => {
    if (!kw) return [];
    return tours
      .filter((t) => {
        const name = (t?.tenTour || '').toLowerCase();
        const dest = (t?.diemDen || '').toLowerCase();
        return name.includes(kw) || dest.includes(kw);
      })
      .slice(0, 5);
  }, [tours, kw]);

  const matchedDestinations = useMemo(() => {
    if (!kw) return [];
    const destSet = new Set();
    tours.forEach((t) => {
      const dest = (t?.diemDen || '').trim();
      if (dest && dest.toLowerCase().includes(kw)) {
        destSet.add(dest);
      }
    });
    return Array.from(destSet).slice(0, 5);
  }, [tours, kw]);

  const hasResults = matchedTours.length > 0 || matchedDestinations.length > 0;

  const handleSelectTour = (tour) => {
    const id = tour?.maTour ?? tour?.id;
    setDropdownOpen(false);
    if (id != null) {
      navigate(`/tour/${id}`);
    } else if (tour?.tenTour) {
      navigate(`/find-your-tour?tenTim=${encodeURIComponent(tour.tenTour)}`);
    }
  };

  const handleSelectDestination = (dest) => {
    setDropdownOpen(false);
    navigate(`/find-your-tour?destination=${encodeURIComponent(dest)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setDropdownOpen(false);
      if (trimmed) {
        navigate(`/find-your-tour?tenTim=${encodeURIComponent(trimmed)}`);
      } else {
        navigate('/find-your-tour');
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  return (
    <section
      className="hero-section hero-random-bg"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <h1 className="hero-title">
          Hành Trình Trọn Vẹn
        </h1>

        <p className="hero-subtitle">
          Những tour du lịch được thiết kế tỉ mỉ cho nhịp sống khám phá hiện đại
        </p>

        <div ref={searchContainerRef} className="hero-search-container">
          <div className="hero-search-bar">
            <div className="search-icon-circle">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#005a8c"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input
              type="text"
              className="hero-search-input"
              placeholder="Bạn muốn đi đâu?"
              value={query}
              onFocus={() => {
                if (trimmed) setDropdownOpen(true);
              }}
              onChange={(e) => {
                const val = e.target.value;
                setQuery(val);
                setDropdownOpen(val.trim().length > 0);
              }}
              onKeyDown={handleSearchKeyDown}
              aria-label="Tìm điểm đến hoặc tên tour"
            />
            {query && (
              <button
                type="button"
                className="hero-search-clear"
                aria-label="Xóa từ khóa"
                onClick={() => {
                  setQuery('');
                  setDropdownOpen(false);
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {dropdownOpen && trimmed.length > 0 && (
            <div className="hero-search-dropdown">
              {matchedTours.length > 0 && (
                <div className="hero-search-section">
                  <div className="hero-search-heading">Tours</div>
                  {matchedTours.map((tour, idx) => {
                    const priceText = formatVND(tour.giaNguoiLon);
                    return (
                      <button
                        key={tour.maTour ?? tour.id ?? idx}
                        type="button"
                        className="hero-search-item hero-search-item--tour"
                        onClick={() => handleSelectTour(tour)}
                      >
                        <div className="hero-search-title">{tour.tenTour}</div>
                        <div className="hero-search-sub">
                          {priceText && (
                            <span className="hero-search-price">{priceText}</span>
                          )}
                          {tour.diemDen && <span>{tour.diemDen}</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {matchedDestinations.length > 0 && (
                <div className="hero-search-section">
                  <div className="hero-search-heading">Destinations</div>
                  {matchedDestinations.map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      className="hero-search-item hero-search-item--dest"
                      onClick={() => handleSelectDestination(dest)}
                    >
                      <div className="hero-search-title">{dest}</div>
                    </button>
                  ))}
                </div>
              )}

              {!hasResults && (
                <div className="hero-search-empty">
                  Không tìm thấy tour hoặc điểm đến khớp với &ldquo;{trimmed}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}