import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tourApi } from '../api/tour/tourApi';
import '../styles/tour.css';

export default function TourList() {
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Lấy các tham số lọc từ URL (nếu có)
    const currentPage = parseInt(searchParams.get('trang') || '0', 10);
    const tenTimParam = searchParams.get('tenTim') || '';
    const giaMinParam = searchParams.get('giaMin') || '';
    const giaMaxParam = searchParams.get('giaMax') || '';
    
    // State chứa dữ liệu từ API
    const [tours, setTours] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    // Gọi API mỗi khi currentPage hoặc các bộ lọc thay đổi
    useEffect(() => {
        setLoading(true);
        tourApi.getTours({ 
            tenTim: tenTimParam || null,
            giaMin: giaMinParam || null,
            giaMax: giaMaxParam || null,
            trang: currentPage, 
            size: 8 
        })
            .then(res => {
                setTours(res.data.content || []);
                setTotalPages(res.data.totalPages || 0);
                setLoading(false);
            })
            .catch(err => {
                console.error("Lỗi lấy danh sách tour:", err);
                setLoading(false);
            });
    }, [currentPage, tenTimParam, giaMinParam, giaMaxParam]);

    // Hàm chuyển trang
    const handlePageChange = (pageIndex) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('trang', pageIndex);
        setSearchParams(newParams);
        window.scrollTo(0, 0); // Cuộn lên đầu trang
    };

    // ===== HÀM XỬ LÝ SỰ KIỆN BỘ LỌC =====
    const handleFilterChange = (key, value, isChecked) => {
        const newParams = new URLSearchParams(searchParams);
        
        if (isChecked) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        
        // Nếu chọn giá, xóa các khoảng giá cũ để tránh xung đột
        if (key === 'priceType') {
            newParams.delete('giaMin');
            newParams.delete('giaMax');
            if (value === 'under3000') newParams.set('giaMax', '75000000'); // 3000 USD ~ 75tr
            if (value === 'over3000') newParams.set('giaMin', '75000000');
        }

        newParams.set('trang', '0'); // Reset về trang đầu tiên khi lọc
        setSearchParams(newParams);
    };

    // ===== LOGIC PHÂN TRANG THÔNG MINH =====
    const renderPagination = () => {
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
                return <span key={`ellipsis-${index}`} className="page-ellipsis">...</span>;
            }
            return (
                <button
                    key={page}
                    className={`page-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => handlePageChange(page)}
                >
                    {page + 1}
                </button>
            );
        });
    };

    return (
        <div className="tour-page-wrapper">
            {/* Banner tiêu đề nhỏ */}
            <div className="tour-page-banner">
                <div className="container">
                    <h1>Find Your Tour</h1>
                    <p>Explore our expertly crafted tours around the world.</p>
                </div>
            </div>

            <div className="container tour-layout">
                {/* CỘT TRÁI: BỘ LỌC (FILTERS) - Giữ nguyên UI */}
                <aside className="tour-filters">
                    <h3>Filter By</h3>
                    
                    <div className="filter-group">
                        <h4>Destination</h4>
                        <label>
                            <input 
                                type="checkbox" 
                                checked={tenTimParam === 'Europe'}
                                onChange={(e) => handleFilterChange('tenTim', 'Europe', e.target.checked)}
                            /> Europe
                        </label>
                        <label>
                            <input 
                                type="checkbox" 
                                checked={tenTimParam === 'North America'}
                                onChange={(e) => handleFilterChange('tenTim', 'North America', e.target.checked)}
                            /> North America
                        </label>
                        <label>
                            <input 
                                type="checkbox" 
                                checked={tenTimParam === 'Asia'}
                                onChange={(e) => handleFilterChange('tenTim', 'Asia', e.target.checked)}
                            /> Asia
                        </label>
                        <label>
                            <input 
                                type="checkbox" 
                                checked={tenTimParam === 'Africa'}
                                onChange={(e) => handleFilterChange('tenTim', 'Africa', e.target.checked)}
                            /> Africa
                        </label>
                    </div>

                    <div className="filter-group">
                        <h4>Price</h4>
                        <label>
                            <input 
                                type="radio" 
                                name="price" 
                                checked={!giaMinParam && !giaMaxParam}
                                onChange={() => handleFilterChange('priceType', 'all', true)}
                            /> All Prices
                        </label>
                        <label>
                            <input 
                                type="radio" 
                                name="price" 
                                checked={giaMaxParam === '75000000'}
                                onChange={() => handleFilterChange('priceType', 'under3000', true)}
                            /> Under $3,000
                        </label>
                        <label>
                            <input 
                                type="radio" 
                                name="price" 
                                checked={giaMinParam === '75000000'}
                                onChange={() => handleFilterChange('priceType', 'over3000', true)}
                            /> $3,000 & Above
                        </label>
                    </div>

                    <div className="filter-group">
                        <h4>Duration</h4>
                        {/* Tạm thời giữ nguyên UI, chưa kết nối API vì Backend chưa có tham số lọc thời lượng */}
                        <label><input type="checkbox" /> Under 7 Days</label>
                        <label><input type="checkbox" /> 7 - 10 Days</label>
                        <label><input type="checkbox" /> Over 10 Days</label>
                    </div>
                </aside>

                {/* CỘT PHẢI: DANH SÁCH TOUR */}
                <div className="tour-results">
                    {/* Thanh công cụ (Sort & Count) */}
                    <div className="tour-toolbar">
                        <span>Hiển thị <strong>{tours.length}</strong> tours</span>
                        <div className="sort-box">
                            <label>Sắp xếp: </label>
                            <select>
                                <option>Đề xuất</option>
                                <option>Giá (Thấp đến Cao)</option>
                                <option>Giá (Cao đến Thấp)</option>
                            </select>
                        </div>
                    </div>

                    {/* Danh sách thẻ Tour (Dữ liệu thật) */}
                    {loading ? (
                        <div className="loading-state">Đang tải dữ liệu...</div>
                    ) : tours.length === 0 ? (
                        <div className="loading-state">Không tìm thấy tour nào.</div>
                    ) : (
                        <div className="tour-list-vertical">
                            {tours.map(tour => (
                                <div key={tour.maTour} className="tour-card-horizontal">
                                    {/* Ảnh bên trái */}
                                    <div className="tour-card-img">
                                        <img 
                                            src={tour.hinhAnhChinh || 'https://picsum.photos/400/300'} 
                                            alt={tour.tenTour} 
                                        />
                                        <span className="tour-badge">{tour.tenLoaiTour}</span>
                                    </div>
                                    
                                    {/* Thông tin bên phải */}
                                    <div className="tour-card-info">
                                        <div className="tour-card-top">
                                            <span className="tour-location">📍 {tour.diemDen}</span>
                                        </div>
                                        <h3 className="tour-title">{tour.tenTour}</h3>
                                        
                                        <div className="tour-rating">
                                            <span className="stars">★★★★★</span>
                                            <span className="rating-score">4.8</span>
                                            <span className="review-count">(120 reviews)</span>
                                        </div>
                                        
                                        <div className="tour-card-bottom">
                                            <div className="tour-price">
                                                <span>Giá từ</span>
                                                <strong>{tour.giaNguoiLon?.toLocaleString('vi-VN')} đ</strong>
                                            </div>
                                            <Link to={`/tour/${tour.maTour}`} className="btn-view-tour">
                                                Xem Chi Tiết
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* PHÂN TRANG THÔNG MINH */}
                    {!loading && totalPages > 1 && (
                        <div className="pagination">
                            <button 
                                className="page-btn" 
                                disabled={currentPage === 0}
                                onClick={() => handlePageChange(currentPage - 1)}
                            >
                                ‹
                            </button>
                            {renderPagination()}
                            <button 
                                className="page-btn" 
                                disabled={currentPage === totalPages - 1}
                                onClick={() => handlePageChange(currentPage + 1)}
                            >
                                ›
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}