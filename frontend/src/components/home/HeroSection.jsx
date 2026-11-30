import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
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

export default function HeroSection() {
  const { data } = useFetch(homeApi.getBanner);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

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

  const handleShuffleImage = () => {
    if (imagePool.length <= 1) return;
    const currentIndex = imagePool.indexOf(bgImage);
    let nextIndex = Math.floor(Math.random() * imagePool.length);
    if (nextIndex === currentIndex) {
      nextIndex = (currentIndex + 1) % imagePool.length;
    }
    setBgImage(imagePool[nextIndex]);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = query.trim();
      if (trimmed) {
        navigate(`/find-your-tour?tenTim=${encodeURIComponent(trimmed)}`);
      } else {
        navigate('/find-your-tour');
      }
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

        <div className="hero-search-container">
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
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              aria-label="Tìm điểm đến hoặc tên tour"
            />
          </div>
        </div>
      </div>

      
    </section>
  );
}

