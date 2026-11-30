import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { tourApi } from '../../api/tour/tourApi';
import useFetch from '../../hooks/useFetch';
import StyleHero from '../../components/travelStyle/StyleHero';
import StyleInfoBar from '../../components/travelStyle/StyleInfoBar';
import StyleFeatures from '../../components/travelStyle/StyleFeatures';
import StyleMoments from '../../components/travelStyle/StyleMoments';
import StyleCTA from '../../components/travelStyle/StyleCTA';
import '../../styles/travelStyle.css';

export default function FaithBasedTours() {
    // 1. Lấy danh sách Tour Văn hóa (để lấy ảnh nền)
    const fetchTours = useCallback(() => {
        return tourApi.getTours({ phongCach: 'Văn hóa', size: 6 });
    }, []);
    const { data: toursData, loading: loadingTours } = useFetch(fetchTours);

    // 2. State chứa đánh giá
    const [reviews, setReviews] = useState([]);
    const [loadingReviews, setLoadingReviews] = useState(true);

    useEffect(() => {
        // Khi đã có danh sách tour Văn hóa
        if (toursData?.content?.length > 0) {
            const maTourVanHoa = toursData.content[0].maTour; // Lấy ID của tour Văn hóa đầu tiên
            
            // Gọi API lấy đánh giá của RIÊNG tour này
            axiosClient.get(`/danh-gia/tour/${maTourVanHoa}`)
                .then(res => {
                    setReviews(res.data || []);
                    setLoadingReviews(false);
                })
                .catch(() => setLoadingReviews(false));
        } else {
            setLoadingReviews(false);
        }
    }, [toursData]);

    if (loadingTours || loadingReviews) {
        return <div style={{ textAlign: 'center', padding: '100px' }}>Đang tải dữ liệu...</div>;
    }

    const tours = toursData?.content || [];

    const data = {
        title: "Faith-Based Travel",
        tagline: "Why Travelers Love Our Faith-Based Travel",
        // Ảnh lấy từ Tour Văn hóa
        heroImage: tours.length > 0 ? tours[0].hinhAnhChinh : '',
        moments: tours.map(tour => tour.hinhAnhChinh),
        
        groupSize: "Small Groups",
        activityLevel: "Varies",
        whatToExpect: "Meaningful experiences and spiritual reflection",

        // Đánh giá lấy đúng của Tour Văn hóa
        features: reviews.length > 0 ? reviews.map(review => ({
            title: `"${review.binhLuan}"`,
            desc: `- ${review.tenNguoiDung} (${review.soSao} ⭐)`
        })) : [
            { title: "Chưa có đánh giá", desc: "Tour Văn hóa này chưa có ai đánh giá." }
        ]
    };

    return (
        <div className="travel-style-page">
            <StyleHero title={data.title} tagline={data.tagline} image={data.heroImage} />
            <StyleInfoBar groupSize={data.groupSize} activityLevel={data.activityLevel} whatToExpect={data.whatToExpect} />
            {/* Nội dung hiển thị Đánh giá */}
            <StyleFeatures title={data.title} features={data.features} />
            <StyleMoments title={data.title} moments={data.moments} />
            <StyleCTA title={data.title} />
        </div>
    );
}