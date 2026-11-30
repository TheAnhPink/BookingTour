import { useCallback } from 'react';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function OurValues() {
    const fetchData = useCallback(() => {
        // Lấy 6 tour bất kỳ từ Database (không lọc phong cách)
        return tourApi.getTours({ size: 6 });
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
            <StyleHero title="Our Values" tagline="The principles that guide everything we do" image={heroImage} />
            <StyleInfoBar groupSize="Global Team" activityLevel="Passion" whatToExpect="Dedication to our travelers" />
            <StyleFeatures title="Our Values" features={features} />
            <StyleMoments title="Our Values" moments={moments} />
            <StyleCTA title="Our Values" />
        </div>
    );
}