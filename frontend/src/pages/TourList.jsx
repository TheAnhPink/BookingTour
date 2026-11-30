import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tourApi } from '../api/tour/tourApi';
import '../styles/tour.css';

export default function TourList() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = parseInt(searchParams.get('trang') || '0', 10);
  const destinationParam = searchParams.get('destination') || '';
  const tenTimParam = searchParams.get('tenTim') || '';
  const giaMinParam = searchParams.get('giaMin') || '';
  const giaMaxParam = searchParams.get('giaMax') || '';

  const effectiveSearchText = useMemo(() => {
    if (destinationParam && destinationParam !== 'new' && destinationParam !== 'all') {
      return destinationParam;
    }
    return tenTimParam;
  }, [destinationParam, tenTimParam]);

  const [tours, setTours] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState('recommended');
  const [loading, setLoading] = useState(true);

  const pageSize = 9;

  useEffect(() => {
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
  }, [currentPage, effectiveSearchText, giaMinParam, giaMaxParam]);

  const sortedTours = useMemo(() => {
    const list = [...tours];
    if (sortBy === 'priceAsc') {
      return list.sort((a, b) => (a.giaNguoiLon ?? 0) - (b.giaNguoiLon ?? 0));
    }
    if (sortBy === 'priceDesc') {
      return list.sort((a, b) => (b.giaNguoiLon ?? 0) - (a.giaNguoiLon ?? 0));
    }
    return list;
  }, [tours, sortBy]);

  const handlePageChange = (pageIndex) => {
    if (pageIndex < 0 || pageIndex >= totalPages) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set('trang', String(pageIndex));
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterChange = (key, value, isChecked) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('destination');

    if (key === 'tenTim') {
      if (isChecked) {
        newParams.set('tenTim', value);
      } else {
        newParams.delete('tenTim');
      }
    }

    if (key === 'priceType') {
      newParams.delete('giaMin');
      newParams.delete('giaMax');
      if (value === 'under3000') newParams.set('giaMax', '75000000');
      if (value === 'over3000') newParams.set('giaMin', '75000000');
    }

    newParams.set('trang', '0');
    setSearchParams(newParams);
  };

  const rangeStart = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const rangeEnd =
    totalElements === 0
      ? 0
      : Math.min(totalElements, currentPage * pageSize + sortedTours.length);

  const renderPaginationButtons = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const delta = 1;

    pages.push(0);

    if (currentPage - delta > 1) {
      pages.push('...');
    }

    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages - 2, currentPage + delta);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage + delta < totalPages - 2) {
      pages.push('...');
    }

    if (totalPages > 1) {
      pages.push(totalPages - 1);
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
    <div className="tour-page-wrapper">
      <div className="tour-page-banner">
        <div className="container">
          <h1>
            {effectiveSearchText ? `Tours: ${effectiveSearchText}` : 'Find Your Tour'}
          </h1>
          <p>Explore our expertly crafted tours around the world.</p>
        </div>
      </div>

      <div className="container tour-layout">
        {/* CỘT TRÁI: BỘ LỌC */}
        <aside className="tour-filters">
          <h3>Filter By</h3>

          <div className="filter-group">
            <h4>Destination</h4>
            {['Europe', 'North America', 'Asia', 'Africa'].map((region) => (
              <label key={region}>
                <input
                  type="checkbox"
                  checked={effectiveSearchText.toLowerCase() === region.toLowerCase()}
                  onChange={(e) => handleFilterChange('tenTim', region, e.target.checked)}
                />{' '}
                {region}
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Price</h4>
            <label>
              <input
                type="radio"
                name="price"
                checked={!giaMinParam && !giaMaxParam}
                onChange={() => handleFilterChange('priceType', 'all', true)}
              />{' '}
              All Prices
            </label>
            <label>
              <input
                type="radio"
                name="price"
                checked={giaMaxParam === '75000000'}
                onChange={() => handleFilterChange('priceType', 'under3000', true)}
              />{' '}
              Under $3,000
            </label>
            <label>
              <input
                type="radio"
                name="price"
                checked={giaMinParam === '75000000'}
                onChange={() => handleFilterChange('priceType', 'over3000', true)}
              />{' '}
              $3,000 &amp; Above
            </label>
          </div>

          <div className="filter-group">
            <h4>Duration</h4>
            <label>
              <input type="checkbox" /> Under 7 Days
            </label>
            <label>
              <input type="checkbox" /> 7 - 10 Days
            </label>
            <label>
              <input type="checkbox" /> Over 10 Days
            </label>
          </div>
        </aside>

        {/* CỘT PHẢI: DANH SÁCH TOUR KIỂU GRID + PHÂN TRANG COLLETTE */}
        <div className="tour-results">
          <div className="tour-toolbar">
            <span>
              Hiển thị <strong>{sortedTours.length}</strong> /{' '}
              <strong>{totalElements}</strong> tours
            </span>
            <div className="sort-box">
              <label htmlFor="tourSortSelect">Sắp xếp: </label>
              <select
                id="tourSortSelect"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Đề xuất</option>
                <option value="priceAsc">Giá (Thấp đến Cao)</option>
                <option value="priceDesc">Giá (Cao đến Thấp)</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Đang tải dữ liệu...</div>
          ) : sortedTours.length === 0 ? (
            <div className="loading-state">Không tìm thấy tour nào.</div>
          ) : (
            <div className="collette-tour-grid">
              {sortedTours.map((tour) => (
                <article key={tour.maTour} className="collette-tour-card">
                  <Link to={`/tour/${tour.maTour}`} className="collette-tour-media">
                    <img
                      src={tour.hinhAnhChinh || 'https://picsum.photos/600/400'}
                      alt={tour.tenTour}
                    />
                    {tour.tenLoaiTour && (
                      <span className="collette-tour-tag">{tour.tenLoaiTour}</span>
                    )}
                  </Link>

                  <div className="collette-tour-body">
                    <div className="collette-tour-dest">{tour.diemDen}</div>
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
                      <Link to={`/tour/${tour.maTour}`} className="collette-btn-detail">
                        Xem Chi Tiết
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* PHÂN TRANG GIỐNG ẢNH MẪU */}
          {!loading && totalElements > 0 && (
            <div className="collette-pagination-wrap">
              <div className="collette-showing-text">
                Showing {rangeStart}-{rangeEnd} of {totalElements} tours
              </div>

              {totalPages > 1 && (
                <nav className="collette-pagination-nav" aria-label="Pagination">
                  <button
                    type="button"
                    className="collette-page-arrow"
                    disabled={currentPage === 0}
                    onClick={() => handlePageChange(currentPage - 1)}
                    aria-label="Previous page"
                  >
                    ‹
                  </button>

                  {renderPaginationButtons()}

                  <button
                    type="button"
                    className="collette-page-arrow"
                    disabled={currentPage >= totalPages - 1}
                    onClick={() => handlePageChange(currentPage + 1)}
                    aria-label="Next page"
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