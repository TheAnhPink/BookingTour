import { useCallback } from 'react';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function CruiseTours() {
    const phongCach = 'Nghỉ dưỡng'; 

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
            <StyleHero title="Cruise Tours" tagline="Unpack once and wake up in a new destination" image={heroImage} />
            <StyleInfoBar groupSize="Varies by Ship" activityLevel="Easy" whatToExpect="Luxury accommodations and stunning ocean views" />
            <StyleFeatures title="Cruise Tours" features={features} />
            <StyleMoments title="Cruise Tours" moments={moments} />
            <StyleCTA title="Cruise Tours" filterValue={phongCach} />
        </div>
    );
}