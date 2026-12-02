import { Link } from 'react-router-dom';

export default function StyleCTA({ title }) {
    return (
        <section className="section style-cta">
            <div className="container" style={{ textAlign: 'center' }}>
                <h2>Sẵn Sàng Khám Phá?</h2>
                <p>Tìm hành trình {title ? title.toLowerCase() : 'phù hợp nhất'} cho bạn ngay hôm nay.</p>
                <Link to="/find-your-tour" className="btn btn-primary btn-lg">Xem Tất Cả Tour</Link>
            </div>
        </section>
    );
}