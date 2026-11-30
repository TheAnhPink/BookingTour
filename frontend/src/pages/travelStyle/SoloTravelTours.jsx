import { useCallback } from 'react';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function SoloTravelTours() {
    const phongCach = 'Mạo hiểm'; 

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
            <StyleHero title="Solo Travel" tagline="Explore the world on your terms" image={heroImage} />
            <StyleInfoBar groupSize="Small Groups" activityLevel="Varies" whatToExpect="No single supplement and freedom to explore" />
            <StyleFeatures title="Solo Travel" features={features} />
            <StyleMoments title="Solo Travel" moments={moments} />
            <StyleCTA title="Solo Travel" filterValue={phongCach} />
        </div>
    );
}