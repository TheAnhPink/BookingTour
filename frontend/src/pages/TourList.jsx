import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { tourApi } from '../api/tour/tourApi';
import { OUR_TOURS_TABS } from '../data/tourRegions';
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
  const khuVucParam = searchParams.get('khuVuc') || '';
  const tenTimParam = searchParams.get('tenTim') || '';
  const styleParam = (searchParams.get('loaiTour') || '').trim();
  const durationParam = searchParams.get('thoiLuong') || '';
  const giaMinParam = searchParams.get('giaMin') || '';
  const giaMaxParam = searchParams.get('giaMax') || '';
  const maKhuyenMaiParam = searchParams.get('maKhuyenMai') || '';
  const tenKMParam = searchParams.get('tenKM') || '';

  const selectedRegion = useMemo(
    () =>
      OUR_TOURS_TABS.find(
        (t) => t.key === khuVucParam && Array.isArray(t.destinations) && t.destinations.length > 0
      ) || null,
    [khuVucParam]
  );

  const effectiveSearchText = useMemo(() => {
    if (destinationParam && destinationParam !== 'new' && destinationParam !== 'all') {
      return destinationParam;
    }
    return tenTimParam;
  }, [destinationParam, tenTimParam]);

  const [sortBy, setSortBy] = useState('recommended');
  const [bannerImage, setBannerImage] = useState(SOFT_BANNER_IMAGES[0]);

  const pageSize = 9;
  const hasClientFacetFilter = Boolean(styleParam || durationParam || selectedRegion);

  // Lấy danh sách tour để sinh facet & hỗ trợ lọc chuẩn khi chọn Phong cách tour / Thời lượng
  const { data: allToursForFacets = [] } = useQuery({
    queryKey: ['allToursForFacets'],
    queryFn: async () => {
      const res = await tourApi.getTours({ trang: 0, size: 500 });
      const data = res?.data || {};
      return Array.isArray(data.content)
        ? data.content
        : Array.isArray(data)
        ? data
        : [];
    },
    staleTime: 2 * 60 * 1000,
  });

  // Trần giá tối đa tự co giãn theo dữ liệu tour hiện có (làm tròn lên bội 5 triệu)
  const maxPriceCeiling = useMemo(() => {
    const maxFound = allToursForFacets.reduce(
      (max, t) => Math.max(max, Number(t?.giaNguoiLon) || 0),
      0
    );
    if (maxFound <= 0) return 100000000;
    return Math.max(10000000, Math.ceil(maxFound / 5000000) * 5000000);
  }, [allToursForFacets]);

  const [priceMinInput, setPriceMinInput] = useState(giaMinParam);
  const [priceMaxInput, setPriceMaxInput] = useState(giaMaxParam);

  useEffect(() => {
    setPriceMinInput(giaMinParam);
    setPriceMaxInput(giaMaxParam);
  }, [giaMinParam, giaMaxParam]);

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

  // Gọi API lấy tour theo trang & bộ lọc phía server bằng TanStack Query
  const { data: serverPageData, isLoading: loadingServer } = useQuery({
    queryKey: ['tourList', currentPage, effectiveSearchText, giaMinParam, giaMaxParam, pageSize],
    queryFn: async () => {
      const res = await tourApi.getTours({
        tenTim: effectiveSearchText || null,
        giaMin: giaMinParam || null,
        giaMax: giaMaxParam || null,
        trang: currentPage,
        size: pageSize,
      });
      const data = res?.data || {};
      const content = Array.isArray(data.content)
        ? data.content
        : Array.isArray(data)
        ? data
        : [];
      return {
        content,
        totalPages: typeof data.totalPages === 'number' ? data.totalPages : 1,
        totalElements: typeof data.totalElements === 'number' ? data.totalElements : content.length,
      };
    },
    enabled: !(hasClientFacetFilter && allToursForFacets.length > 0),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });

  const tours = serverPageData?.content || [];
  const totalPages = serverPageData?.totalPages || 0;
  const totalElements = serverPageData?.totalElements || 0;
  const loading = !(hasClientFacetFilter && allToursForFacets.length > 0) && loadingServer;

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

      if (selectedRegion) {
        pool = pool.filter((t) => {
          const destLower = (t.diemDen || '').toLowerCase();
          const nameLower = (t.tenTour || '').toLowerCase();
          return selectedRegion.destinations.some(
            (kw) => destLower.includes(kw) || nameLower.includes(kw)
          );
        });
      }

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
    selectedRegion,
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
    effectiveSearchText || selectedRegion || styleParam || durationParam || giaMinParam || giaMaxParam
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

  const applyPriceRange = (minRaw, maxRaw) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('giaMin');
    newParams.delete('giaMax');

    let minVal = minRaw !== '' && minRaw != null ? Math.max(0, Number(minRaw)) : null;
    let maxVal = maxRaw !== '' && maxRaw != null ? Math.max(0, Number(maxRaw)) : null;

    if (minVal != null && Number.isNaN(minVal)) minVal = null;
    if (maxVal != null && Number.isNaN(maxVal)) maxVal = null;

    if (minVal != null && maxVal != null && minVal > maxVal) {
      [minVal, maxVal] = [maxVal, minVal];
    }

    if (minVal != null && minVal > 0) {
      newParams.set('giaMin', String(Math.round(minVal)));
    }
    if (maxVal != null && maxVal < maxPriceCeiling) {
      newParams.set('giaMax', String(Math.round(maxVal)));
    }

    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const sliderMinVal = Math.min(
    maxPriceCeiling,
    Math.max(0, priceMinInput !== '' ? Number(priceMinInput) || 0 : 0)
  );
  const sliderMaxVal = Math.min(
    maxPriceCeiling,
    Math.max(sliderMinVal, priceMaxInput !== '' ? Number(priceMaxInput) || maxPriceCeiling : maxPriceCeiling)
  );

  const sliderMinPercent = (sliderMinVal / maxPriceCeiling) * 100;
  const sliderMaxPercent = (sliderMaxVal / maxPriceCeiling) * 100;

  const QUICK_PRICE_PRESETS = [
    { label: 'Dưới 5 tr', min: '', max: '5000000' },
    { label: '5 - 15 tr', min: '5000000', max: '15000000' },
    { label: '15 - 50 tr', min: '15000000', max: '50000000' },
    { label: 'Trên 50 tr', min: '50000000', max: '' },
  ];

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
                : selectedRegion
                ? `Tour khu vực: ${selectedRegion.label}`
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
            <div className="price-filter-head">
              <h4>Mức giá</h4>
              {(giaMinParam || giaMaxParam) && (
                <button
                  type="button"
                  className="price-reset-link"
                  onClick={() => applyPriceRange('', '')}
                >
                  Xóa
                </button>
              )}
            </div>

            <div className="price-range-summary">
              <span>{sliderMinVal.toLocaleString('vi-VN')} đ</span>
              <span>—</span>
              <span>{sliderMaxVal.toLocaleString('vi-VN')} đ</span>
            </div>

            <div className="price-dual-slider">
              <div className="price-slider-track" />
              <div
                className="price-slider-fill"
                style={{
                  left: `${sliderMinPercent}%`,
                  width: `${Math.max(0, sliderMaxPercent - sliderMinPercent)}%`,
                }}
              />
              <input
                type="range"
                min={0}
                max={maxPriceCeiling}
                step={500000}
                value={sliderMinVal}
                aria-label="Giá tối thiểu"
                className="price-range-input"
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), sliderMaxVal);
                  setPriceMinInput(val > 0 ? String(val) : '');
                }}
                onMouseUp={() => applyPriceRange(priceMinInput, priceMaxInput)}
                onTouchEnd={() => applyPriceRange(priceMinInput, priceMaxInput)}
              />
              <input
                type="range"
                min={0}
                max={maxPriceCeiling}
                step={500000}
                value={sliderMaxVal}
                aria-label="Giá tối đa"
                className="price-range-input"
                onChange={(e) => {
                  const val = Math.max(Number(e.target.value), sliderMinVal);
                  setPriceMaxInput(val < maxPriceCeiling ? String(val) : '');
                }}
                onMouseUp={() => applyPriceRange(priceMinInput, priceMaxInput)}
                onTouchEnd={() => applyPriceRange(priceMinInput, priceMaxInput)}
              />
            </div>

            <form
              className="price-inputs-row"
              onSubmit={(e) => {
                e.preventDefault();
                applyPriceRange(priceMinInput, priceMaxInput);
              }}
            >
              <div className="price-input-box">
                <label htmlFor="filter-price-min">Từ (đ)</label>
                <input
                  id="filter-price-min"
                  type="number"
                  min={0}
                  step={500000}
                  placeholder="0"
                  value={priceMinInput}
                  onChange={(e) => setPriceMinInput(e.target.value)}
                />
              </div>
              <div className="price-input-box">
                <label htmlFor="filter-price-max">Đến (đ)</label>
                <input
                  id="filter-price-max"
                  type="number"
                  min={0}
                  step={500000}
                  placeholder={String(maxPriceCeiling)}
                  value={priceMaxInput}
                  onChange={(e) => setPriceMaxInput(e.target.value)}
                />
              </div>
              <button type="submit" className="price-apply-btn">
                Áp dụng
              </button>
            </form>

            <div className="price-preset-chips">
              {QUICK_PRICE_PRESETS.map((preset) => {
                const isActive = giaMinParam === preset.min && giaMaxParam === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`price-preset-chip ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      if (isActive) {
                        applyPriceRange('', '');
                      } else {
                        setPriceMinInput(preset.min);
                        setPriceMaxInput(preset.max);
                        applyPriceRange(preset.min, preset.max);
                      }
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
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
          {!loading && effectiveTotalPages > 1 && (
            <div className="collette-pagination-wrap">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}