import { useCallback } from 'react';
import { dealApi } from '../../api/deals/dealApi';
import useFetch from '../../hooks/useFetch';

function getDealCategory(deal) {
    if (deal.loaiGiamGia === 'PHAN_TRAM') {
        return { name: 'Giảm theo %', icon: '🏷️' };
    }

    const amount = Number(deal.giaTriGiam) || 0;
    if (amount <= 300000) {
        return { name: 'Giảm tiền mặt (≤ 300K)' };
    }
    return { name: 'Giảm tiền mặt (> 300K)' };
}

export default function RegionDeals() {
    const fetchDeals = useCallback(() => dealApi.getActiveDeals(), []);
    const { data: deals, loading } = useFetch(fetchDeals);

    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải khu vực...</div>;
    if (!deals || deals.length === 0) return null;

    const regionsMap = {};
    deals.forEach((deal) => {
        const { name: regionName, icon } = getDealCategory(deal);
        if (!regionsMap[regionName]) {
            regionsMap[regionName] = { name: regionName, count: 0, icon };
        }
        regionsMap[regionName].count += 1;
    });

    const regions = Object.values(regionsMap);

    return (
        <section className="section region-deals">
            <div className="container">
                <div className="section-header">
                    <h2>Travel Deals By Region</h2>
                    <p>With over 170 tours to choose from across all 7 continents, there’s a tour — and a deal — for every type of traveler.</p>
                </div>
                <div className="region-grid">
                    {regions.map((region) => (
                        <div key={region.name} className="region-card">
                            <span className="region-icon">{region.icon}</span>
                            <h4>{region.name}</h4>
                            <p>{region.count} Deals</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}