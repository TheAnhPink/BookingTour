import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tourApi } from '../api/tour/tourApi';
import '../styles/tour.css';

const SOFT_BANNER_IMAGES = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=80',
];

function getTourStyleName(tour) {
  return (tour?.tenLoaiTour || tour?.loaiTour || tour?.tenLoai || '').trim();
}

function extractDaysFromTour(tour) {
  if (typeof tour?.soNgay === 'number' && !Number.isNaN(tour.soNgay)) {
    return tour.soNgay;
  }
  const match = (tour?.tenTour || '').match(/(\d+)\s*Ngày/i);
  return match ? parseInt(match[1], 10) : null;
}

export default function TourList() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Math.max(0, parseInt(searchParams.get('trang') || '0', 10) || 0);
  const destinationParam = searchParams.get('destination') || '';
  const tenTimParam = searchParams.get('tenTim') || '';
  const styleParam = (searchParams.get('loaiTour') || '').trim();
  const durationParam = searchParams.get('thoiLuong') || '';
  const giaMinParam = searchParams.get('giaMin') || '';
  const giaMaxParam = searchParams.get('giaMax') || '';
  const maKhuyenMaiParam = searchParams.get('maKhuyenMai') || '';
  const tenKMParam = searchParams.get('tenKM') || '';

  const effectiveSearchText = useMemo(() => {
    if (destinationParam && destinationParam !== 'new' && destinationParam !== 'all') {
      return destinationParam;
    }
    return tenTimParam;
  }, [destinationParam, tenTimParam]);

  const [tours, setTours] = useState([]);
  const [allToursForFacets, setAllToursForFacets] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState('recommended');
  const [loading, setLoading] = useState(true);
  const [bannerImage, setBannerImage] = useState(SOFT_BANNER_IMAGES[0]);

  const pageSize = 9;
  const hasClientFacetFilter = Boolean(styleParam || durationParam);

  // Chọn ngẫu nhiên ảnh nền nhẹ cho banner (không đổi khi chỉ tick Phong cách tour)
  useEffect(() => {
    const candidates = [
      ...allToursForFacets.map((t) => t.hinhAnhChinh).filter(Boolean),
      ...SOFT_BANNER_IMAGES,
    ];
    if (candidates.length > 0) {
      const randomIndex = Math.floor(Math.random() * candidates.length);
      setBannerImage(candidates[randomIndex]);
    }
  }, [allToursForFacets, currentPage, effectiveSearchText]);

  // Lấy danh sách tour để sinh facet & hỗ trợ lọc chuẩn khi chọn Phong cách tour / Thời lượng
  useEffect(() => {
    tourApi
      .getTours({ trang: 0, size: 500 })
      .then((res) => {
        const data = res?.data || {};
        const content = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setAllToursForFacets(content);
      })
      .catch(() => {
        setAllToursForFacets([]);
      });
  }, []);

  // Gọi API lấy tour theo trang & bộ lọc phía server
  useEffect(() => {
    if (hasClientFacetFilter && allToursForFacets.length > 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    tourApi
      .getTours({
        tenTim: effectiveSearchText || null,
        giaMin: giaMinParam || null,
        giaMax: giaMaxParam || null,
        trang: currentPage,
        size: pageSize,
      })
      .then((res) => {
        const data = res?.data || {};
        const content = Array.isArray(data.content)
          ? data.content
          : Array.isArray(data)
          ? data
          : [];
        setTours(content);
        setTotalPages(typeof data.totalPages === 'number' ? data.totalPages : 1);
        setTotalElements(
          typeof data.totalElements === 'number' ? data.totalElements : content.length
        );
        setLoading(false);
      })
      .catch((err) => {
        console.error('Lỗi lấy danh sách tour:', err);
        setTours([]);
        setTotalPages(0);
        setTotalElements(0);
        setLoading(false);
      });
  }, [
    currentPage,
    effectiveSearchText,
    giaMinParam,
    giaMaxParam,
    hasClientFacetFilter,
    allToursForFacets.length,
  ]);

  const destinationFacets = useMemo(() => {
    const counts = new Map();
    allToursForFacets.forEach((t) => {
      const dest = (t.diemDen || '').trim();
      if (!dest) return;
      counts.set(dest, (counts.get(dest) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  }, [allToursForFacets]);

  const styleFacets = useMemo(() => {
    const counts = new Map();
    allToursForFacets.forEach((t) => {
      const style = getTourStyleName(t);
      if (!style) return;
      counts.set(style, (counts.get(style) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  }, [allToursForFacets]);

  const durationFacets = useMemo(() => {
    let under7 = 0;
    let mid7To10 = 0;
    let over10 = 0;
    allToursForFacets.forEach((t) => {
      const days = extractDaysFromTour(t);
      if (days == null) return;
      if (days < 7) under7 += 1;
      else if (days <= 10) mid7To10 += 1;
      else over10 += 1;
    });
    return [
      { key: 'under7', label: 'Dưới 7 ngày', count: under7 },
      { key: '7-10', label: '7 – 10 ngày', count: mid7To10 },
      { key: 'over10', label: 'Trên 10 ngày', count: over10 },
    ].filter((item) => item.count > 0);
  }, [allToursForFacets]);

  const { displayedTours, effectiveTotalElements, effectiveTotalPages } = useMemo(() => {
    if (hasClientFacetFilter) {
      let pool = [...allToursForFacets];

      if (effectiveSearchText) {
        const q = effectiveSearchText.toLowerCase();
        pool = pool.filter(
          (t) =>
            (t.tenTour || '').toLowerCase().includes(q) ||
            (t.diemDen || '').toLowerCase().includes(q)
        );
      }

      if (giaMinParam) {
        const minVal = Number(giaMinParam);
        if (!Number.isNaN(minVal)) {
          pool = pool.filter((t) => Number(t.giaNguoiLon ?? 0) >= minVal);
        }
      }

      if (giaMaxParam) {
        const maxVal = Number(giaMaxParam);
        if (!Number.isNaN(maxVal)) {
          pool = pool.filter((t) => Number(t.giaNguoiLon ?? 0) <= maxVal);
        }
      }

      if (styleParam) {
        const targetStyle = styleParam.toLowerCase();
        pool = pool.filter(
          (t) => getTourStyleName(t).toLowerCase() === targetStyle
        );
      }

      if (durationParam) {
        pool = pool.filter((t) => {
          const days = extractDaysFromTour(t);
          if (days == null) return false;
          if (durationParam === 'under7') return days < 7;
          if (durationParam === '7-10') return days >= 7 && days <= 10;
          if (durationParam === 'over10') return days > 10;
          return true;
        });
      }

      if (sortBy === 'priceAsc') {
        pool.sort((a, b) => (a.giaNguoiLon ?? 0) - (b.giaNguoiLon ?? 0));
      } else if (sortBy === 'priceDesc') {
        pool.sort((a, b) => (b.giaNguoiLon ?? 0) - (a.giaNguoiLon ?? 0));
      }

      const calcTotalPages = Math.ceil(pool.length / pageSize);
      const safePage =
        calcTotalPages > 0 ? Math.min(currentPage, calcTotalPages - 1) : 0;
      const startIdx = safePage * pageSize;

      return {
        displayedTours: pool.slice(startIdx, startIdx + pageSize),
        effectiveTotalElements: pool.length,
        effectiveTotalPages: calcTotalPages,
      };
    }

    let list = [...tours];
    if (sortBy === 'priceAsc') {
      list.sort((a, b) => (a.giaNguoiLon ?? 0) - (b.giaNguoiLon ?? 0));
    } else if (sortBy === 'priceDesc') {
      list.sort((a, b) => (b.giaNguoiLon ?? 0) - (a.giaNguoiLon ?? 0));
    }

    return {
      displayedTours: list,
      effectiveTotalElements: totalElements,
      effectiveTotalPages: totalPages,
    };
  }, [
    hasClientFacetFilter,
    allToursForFacets,
    effectiveSearchText,
    giaMinParam,
    giaMaxParam,
    styleParam,
    durationParam,
    sortBy,
    currentPage,
    tours,
    totalElements,
    totalPages,
  ]);

  const hasActiveFilters = Boolean(
    effectiveSearchText || styleParam || durationParam || giaMinParam || giaMaxParam
  );

  const handleClearFilters = () => {
    setSearchParams({});
  };

  const handlePageChange = (pageIndex) => {
    if (pageIndex < 0 || pageIndex >= effectiveTotalPages) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set('trang', String(pageIndex));
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDestinationToggle = (destValue, isChecked) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('destination');
    if (isChecked) {
      newParams.set('tenTim', destValue);
    } else {
      newParams.delete('tenTim');
    }
    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const handleStyleToggle = (styleValue, isChecked) => {
    const newParams = new URLSearchParams(searchParams);
    if (isChecked) {
      newParams.set('loaiTour', styleValue);
    } else {
      newParams.delete('loaiTour');
    }
    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const handleDurationToggle = (durKey, isChecked) => {
    const newParams = new URLSearchParams(searchParams);
    if (isChecked) {
      newParams.set('thoiLuong', durKey);
    } else {
      newParams.delete('thoiLuong');
    }
    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const handlePriceChange = (priceType) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('giaMin');
    newParams.delete('giaMax');
    if (priceType === 'under3000') newParams.set('giaMax', '75000000');
    if (priceType === 'over3000') newParams.set('giaMin', '75000000');
    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const rangeStart =
    effectiveTotalElements === 0 ? 0 : currentPage * pageSize + 1;
  const rangeEnd =
    effectiveTotalElements === 0
      ? 0
      : Math.min(effectiveTotalElements, currentPage * pageSize + displayedTours.length);

  const renderPaginationButtons = () => {
    if (effectiveTotalPages <= 1) return null;

    const pages = [];
    const delta = 1;

    pages.push(0);

    if (currentPage - delta > 1) {
      pages.push('...');
    }

    const start = Math.max(1, currentPage - delta);
    const end = Math.min(effectiveTotalPages - 2, currentPage + delta);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage + delta < effectiveTotalPages - 2) {
      pages.push('...');
    }

    if (effectiveTotalPages > 1) {
      pages.push(effectiveTotalPages - 1);
    }

    return pages.map((page, index) => {
      if (page === '...') {
        return (
          <span key={`ellipsis-${index}`} className="collette-page-ellipsis">
            ...
          </span>
        );
      }
      return (
        <button
          key={page}
          type="button"
          className={`collette-page-num ${currentPage === page ? 'is-active' : ''}`}
          onClick={() => handlePageChange(page)}
          aria-current={currentPage === page ? 'page' : undefined}
        >
          {page + 1}
        </button>
      );
    });
  };

  return (
    <div className="fyt-page-shell">
      {/* BANNER ĐẦU TRANG VỚI HÌNH ẢNH NGẪU NHIÊN & MÀU NHẸ */}
      <section
        className="fyt-soft-banner"
        style={{ backgroundImage: `url(${bannerImage})` }}
        aria-label="Khám phá danh sách tour"
      >
        <div className="fyt-soft-banner-scrim">
          <div className="container fyt-soft-banner-inner">
            <h1>
              {effectiveSearchText
                ? `Tour theo: ${effectiveSearchText}`
                : styleParam
                ? `Phong cách: ${styleParam}`
                : 'Tìm Hành Trình Của Bạn'}
            </h1>
            <p>
              Lựa chọn nhẹ nhàng giữa những hành trình giàu cảm hứng, lịch trình rõ ràng và điểm đến đáng nhớ.
            </p>
          </div>
        </div>
      </section>

      {maKhuyenMaiParam && (
        <div className="container" style={{ marginTop: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              padding: '12px 16px',
              borderRadius: 10,
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#166534',
              fontSize: 14,
            }}
          >
            <div>
              Đang xem các tour áp dụng ưu đãi{' '}
              <strong>{tenKMParam || `Mã #${maKhuyenMaiParam}`}</strong> — Chọn tour bên dưới và nhập mã{' '}
              <strong>{maKhuyenMaiParam}</strong> ở bước đặt tour để được giảm giá.
            </div>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('maKhuyenMai');
                next.delete('tenKM');
                setSearchParams(next);
              }}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #86efac',
                background: '#ffffff',
                color: '#166534',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <div className="container tour-layout fyt-layout-spaced">
        {/* CỘT TRÁI: BỘ LỌC */}
        <aside className="tour-filters fyt-filter-card">
          <div className="filter-header-row">
            <h3>Lọc Hành Trình</h3>
            {hasActiveFilters && (
              <button
                type="button"
                className="filter-clear-btn"
                onClick={handleClearFilters}
              >
                Đặt lại
              </button>
            )}
          </div>

          {destinationFacets.length > 0 && (
            <div className="filter-group">
              <h4>Điểm đến</h4>
              <div className="filter-options-scroll">
                {destinationFacets.map((item) => {
                  const checked =
                    effectiveSearchText.toLowerCase() === item.value.toLowerCase();
                  return (
                    <label
                      key={item.value}
                      className={`filter-option ${checked ? 'is-selected' : ''}`}
                    >
                      <span className="filter-option-left">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            handleDestinationToggle(item.value, e.target.checked)
                          }
                        />
                        <span>{item.value}</span>
                      </span>
                      <span className="filter-count">{item.count}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {styleFacets.length > 0 && (
            <div className="filter-group">
              <h4>Phong cách tour</h4>
              {styleFacets.map((item) => {
                const checked =
                  styleParam.toLowerCase() === item.value.toLowerCase();
                return (
                  <label
                    key={item.value}
                    className={`filter-option ${checked ? 'is-selected' : ''}`}
                  >
                    <span className="filter-option-left">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          handleStyleToggle(item.value, e.target.checked)
                        }
                      />
                      <span>{item.value}</span>
                    </span>
                    <span className="filter-count">{item.count}</span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="filter-group">
            <h4>Mức giá</h4>
            <label
              className={`filter-option ${!giaMinParam && !giaMaxParam ? 'is-selected' : ''}`}
            >
              <span className="filter-option-left">
                <input
                  type="radio"
                  name="price"
                  checked={!giaMinParam && !giaMaxParam}
                  onChange={() => handlePriceChange('all')}
                />
                <span>Tất cả mức giá</span>
              </span>
            </label>
            <label
              className={`filter-option ${giaMaxParam === '75000000' ? 'is-selected' : ''}`}
            >
              <span className="filter-option-left">
                <input
                  type="radio"
                  name="price"
                  checked={giaMaxParam === '75000000'}
                  onChange={() => handlePriceChange('under3000')}
                />
                <span>Dưới 75.000.000 đ</span>
              </span>
            </label>
            <label
              className={`filter-option ${giaMinParam === '75000000' ? 'is-selected' : ''}`}
            >
              <span className="filter-option-left">
                <input
                  type="radio"
                  name="price"
                  checked={giaMinParam === '75000000'}
                  onChange={() => handlePriceChange('over3000')}
                />
                <span>Từ 75.000.000 đ</span>
              </span>
            </label>
          </div>

          {durationFacets.length > 0 && (
            <div className="filter-group">
              <h4>Thời lượng</h4>
              {durationFacets.map((item) => {
                const checked = durationParam === item.key;
                return (
                  <label
                    key={item.key}
                    className={`filter-option ${checked ? 'is-selected' : ''}`}
                  >
                    <span className="filter-option-left">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          handleDurationToggle(item.key, e.target.checked)
                        }
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="filter-count">{item.count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </aside>

        {/* CỘT PHẢI: DANH SÁCH TOUR */}
        <div className="tour-results">
          <div className="tour-toolbar fyt-toolbar-soft">
            <span>
              Đang hiển thị <strong>{displayedTours.length}</strong> /{' '}
              <strong>{effectiveTotalElements}</strong> hành trình
            </span>
            <div className="sort-box">
              <label htmlFor="tourSortSelect">Sắp xếp: </label>
              <select
                id="tourSortSelect"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Đề xuất</option>
                <option value="priceAsc">Giá: Thấp đến Cao</option>
                <option value="priceDesc">Giá: Cao đến Thấp</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Đang tải danh sách hành trình...</div>
          ) : displayedTours.length === 0 ? (
            <div className="loading-state">
              Chưa tìm thấy tour phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="collette-tour-grid">
              {displayedTours.map((tour) => {
                const tourStyle = getTourStyleName(tour);
                return (
                  <article
                    key={tour.maTour}
                    className="collette-tour-card fyt-card-soft"
                  >
                    <Link
                      to={`/tour/${tour.maTour}`}
                      className="collette-tour-media"
                    >
                      <img
                        src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                        alt={tour.tenTour}
                        loading="lazy"
                      />
                      {tourStyle && (
                        <span className="collette-tour-tag">{tourStyle}</span>
                      )}
                    </Link>

                    <div className="collette-tour-body">
                      <div className="collette-tour-dest">📍 {tour.diemDen}</div>
                      <h3 className="collette-tour-name">
                        <Link to={`/tour/${tour.maTour}`}>{tour.tenTour}</Link>
                      </h3>

                      <div className="collette-tour-meta">
                        <span className="collette-stars">★★★★★</span>
                        <span className="collette-rating-val">4.8</span>
                        <span className="collette-rating-cnt">(120)</span>
                      </div>

                      <div className="collette-tour-footer">
                        <div className="collette-price-block">
                          <span className="collette-price-label">Giá từ</span>
                          <strong className="collette-price-amount">
                            {tour.giaNguoiLon?.toLocaleString('vi-VN')} đ
                          </strong>
                        </div>
                        <Link
                          to={`/tour/${tour.maTour}`}
                          className="collette-btn-detail"
                        >
                          Xem Chi Tiết
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* PHÂN TRANG */}
          {!loading && effectiveTotalElements > 0 && (
            <div className="collette-pagination-wrap">
              <div className="collette-showing-text">
                Hiển thị {rangeStart}–{rangeEnd} trên {effectiveTotalElements} tour
              </div>

              {effectiveTotalPages > 1 && (
                <nav className="collette-pagination-nav" aria-label="Phân trang">
                  <button
                    type="button"
                    className="collette-page-arrow"
                    disabled={currentPage === 0}
                    onClick={() => handlePageChange(currentPage - 1)}
                    aria-label="Trang trước"
                  >
                    ‹
                  </button>

                  {renderPaginationButtons()}

                  <button
                    type="button"
                    className="collette-page-arrow"
                    disabled={currentPage >= effectiveTotalPages - 1}
                    onClick={() => handlePageChange(currentPage + 1)}
                    aria-label="Trang sau"
                  >
                    ›
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}