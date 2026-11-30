import { useCallback } from 'react';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';

import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function ClassicTours() {
    const phongCach = 'Khám phá'; 

    const fetchClassicTours = useCallback(() => {
        return tourApi.getTours({ phongCach: phongCach, size: 6 });
    }, []);

    const { data, loading } = useFetch(fetchClassicTours);

    if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Đang tải dữ liệu từ Database...</div>;
    
    const tours = data?.content || [];

    const heroImage = tours.length > 0 ? tours[0].hinhAnhChinh : '';

    const features = tours.map(tour => ({
        title: tour.tenTour,
        desc: `Điểm đến: ${tour.diemDen} | Giá từ: ${tour.giaNguoiLon?.toLocaleString('vi-VN')} đ`
    }));

    const moments = tours.map(tour => tour.hinhAnhChinh);

    return (
        <div className="travel-style-page">
            <StyleHero 
                title="Classic Tours" 
                tagline="Khám phá những hành trình tuyệt vời nhất" 
                image={heroImage} 
            />
            
            <StyleInfoBar 
                groupSize="Small Groups" 
                activityLevel="Moderate" 
                whatToExpect="Trải nghiệm tuyệt vời cùng các tour du lịch" 
            />
            
            <StyleFeatures title="Classic Tours" features={features} />
            
            <StyleMoments title="Classic Tours" moments={moments} />
            
            <StyleCTA title="Classic Tours" filterValue={phongCach} />
        </div>
    );
}