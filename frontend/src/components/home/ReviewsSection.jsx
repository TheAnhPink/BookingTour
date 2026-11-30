import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import './../../styles/home.css';

export default function ReviewsSection() {
    // Gọi API lấy 3 đánh giá mới nhất
    const { data: reviews, loading } = useFetch(homeApi.getLatestReviews);

    // Nếu đang tải hoặc không có đánh giá nào thì ẩn đi
    if (loading || !reviews || reviews.length === 0) {
        return null;
    }

    // Tạo chuỗi sao đánh giá theo số điểm
    const renderStars = (soSao) => {
        const fullStars = '★'.repeat(soSao);
        const emptyStars = '☆'.repeat(5 - soSao);
        return fullStars + emptyStars;
    };

    return (
        <section className="section reviews">
            <div className="container">
                <div className="reviews-header">
                    <h2>Collette Traveler Reviews</h2>
                    <div className="rating-badge">
                        <span className="rating-score">4.8</span>
                        <span className="rating-outof">out of 5</span>
                        <span className="rating-count">— backed by 32,688 lifetime reviews</span>
                    </div>
                </div>

                <div className="reviews-grid">
                    {reviews.map((r, index) => (
                        <div key={index} className="review-card">
                            {/* Hiển thị số sao */}
                            <div className="review-stars" style={{ color: '#f4b400', fontSize: '20px' }}>
                                {renderStars(r.soSao)}
                            </div>
                            
                            {/* Hiển thị bình luận */}
                            <p className="review-text">"{r.binhLuan}"</p>
                            
                            {/* Hiển thị tên người dùng và tên tour */}
                            <p className="review-author">
                                — {r.tenNguoiDung} <br/>
                                <span style={{ fontSize: '13px', color: '#888' }}>
                                    (Tour: {r.tenTour})
                                </span>
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}