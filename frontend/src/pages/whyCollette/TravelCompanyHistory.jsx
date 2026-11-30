import { useCallback } from 'react';
import { whyColletteData } from '../../data/whyColletteData';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function TravelCompanyHistory() {
    // 1. Gọi API lấy 6 tour từ Database để lấy ảnh
    const fetchTours = useCallback(() => tourApi.getTours({ size: 6 }), []);
    const { data: toursData, loading } = useFetch(fetchTours);

    if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Đang tải dữ liệu...</div>;

    // 2. Xử lý dữ liệu ảnh
    const tours = toursData?.content || [];
    const defaultImage = 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?q=80&w=2000';
    
    // 3. Lấy dữ liệu text tĩnh (Lịch sử các mốc thời gian)
    const staticData = whyColletteData['travel-company-history'];

    // 4. Tạo mảng moments động (thay ảnh tĩnh bằng ảnh từ DB)
    // Lưu ý: Mảng moments trong file data có thể đang rỗng, nên ta cần kiểm tra an toàn.
    const dynamicMoments = (staticData.moments || []).map((moment, index) => {
        const dbImage = tours[index]?.hinhAnhChinh; 
        return {
            ...moment,
            image: dbImage || moment.image || defaultImage
        };
    });

    // 5. Tạo object data hoàn chỉnh
    const dynamicData = {
        ...staticData,
        heroImage: tours[0]?.hinhAnhChinh || staticData.heroImage || defaultImage,
        moments: dynamicMoments
    };

    return (
        <div className="travel-style-page">
            <StyleHero 
                title={dynamicData.title} 
                tagline={dynamicData.tagline} 
                image={dynamicData.heroImage} 
            />
            <StyleInfoBar 
                groupSize={dynamicData.groupSize} 
                activityLevel={dynamicData.activityLevel} 
                whatToExpect={dynamicData.whatToExpect} 
            />
            <StyleFeatures 
                title={dynamicData.title} 
                features={dynamicData.features} 
            />
            <StyleMoments 
                title={dynamicData.title} 
                moments={dynamicData.moments} 
            />
            <StyleCTA title={dynamicData.title} />
        </div>
    );
}