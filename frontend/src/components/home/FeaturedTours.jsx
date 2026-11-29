import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { homeApi } from '../../api/home/homeApi';
import './../../styles/home.css';

export default function FeaturedTours() {
    const { data: tours, loading } = useFetch(homeApi.getFeaturedTours);

    // Hiển thị trạng thái đang tải
    if (loading) {
        return (
            <section className="section featured">
                <div className="container">
                    <p style={{ textAlign: 'center', padding: '50px' }}>Đang tải tour nổi bật...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="section featured">
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>Featured Tours</h2>
                        <p>Hand-picked journeys that travelers like you love.</p>
                    </div>
                    <Link to="/find-your-tour" className="see-all">View All Tours →</Link>
                </div>

                <div className="tour-grid">
                    {tours?.map((tour) => (
                        <div key={tour.maTour} className="tour-card">
                            <div className="tour-image">
                                <img
                                    src={tour.hinhAnhChinh || `https://picsum.photos/seed/tour${tour.maTour}/600/400`}
                                    alt={tour.tenTour}
                                />
                                <span className="tour-duration">{tour.thoiLuong}</span>
                            </div>
                            <div className="tour-body">
                                <h3>{tour.tenTour}</h3>
                                <p style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>
                                    📍 {tour.diemDen}
                                </p>
                                <p className="tour-price">
                                    Từ {tour.giaNguoiLon?.toLocaleString('vi-VN')} đ
                                </p>
                                <Link to={`/tour/${tour.maTour}`} className="btn btn-outline btn-sm">
                                    View Tour
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}