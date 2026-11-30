import { useCallback } from 'react';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function SmallGroupTours() {
    const phongCach = null;

    const fetchData = useCallback(() => {
        return tourApi.getTours({ phongCach: phongCach, size: 6 });
    }, []);

    const { data, loading } = useFetch(fetchData);

    if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Đang tải dữ liệu...</div>;
    
    const tours = data?.content || [];
    const heroImage = tours.length > 0 ? tours[0].hinhAnhChinh : '';
    const features = tours.map(tour => ({
        title: tour.tenTour,
        desc: `Điểm đến: ${tour.diemDen} | Giá từ: ${tour.giaNguoiLon?.toLocaleString('vi-VN')} đ`
    }));
    const moments = tours.map(tour => tour.hinhAnhChinh);

    return (
        <div className="travel-style-page">
            <StyleHero title="Small Group Tours" tagline="Intimate adventures and deeper connections" image={heroImage} />
            <StyleInfoBar groupSize="Max 16 Guests" activityLevel="Moderate" whatToExpect="Boutique hotels and insider access" />
            <StyleFeatures title="Small Group Tours" features={features} />
            <StyleMoments title="Small Group Tours" moments={moments} />
            <StyleCTA title="Small Group Tours" filterValue={phongCach} />
        </div>
    );
}