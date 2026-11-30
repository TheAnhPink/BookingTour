import { useCallback } from 'react';
import { dealApi } from '../../api/deals/dealApi';
import useFetch from '../../hooks/useFetch';
import DealCard from './DealCard';

export default function CurrentDeals() {
    const fetchDeals = useCallback(() => dealApi.getActiveDeals(), []);
    const { data: deals, loading } = useFetch(fetchDeals);

    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải ưu đãi...</div>;
    if (!deals || deals.length === 0) return null;

    return (
        <section className="section current-deals">
            <div className="container">
                <div className="section-header">
                    <h2>Current Guided Tour Deals</h2>
                    <p>Khám phá các ưu đãi giới hạn thời gian cho các tour du lịch được chọn lọc.</p>
                </div>
                <div className="deals-grid">
                    {deals.map(deal => (
                        <DealCard key={deal.maKhuyenMai} deal={deal} />
                    ))}
                </div>
            </div>
        </section>
    );
}