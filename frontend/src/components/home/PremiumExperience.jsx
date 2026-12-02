import { Link } from 'react-router-dom';
import './../../styles/home.css';

const features = [
  {
    code: '01',
    title: 'Dẫn Dắt Bởi Chuyên Gia',
    desc: 'Đội ngũ địa phương am hiểu sâu sắc điểm đến và cộng đồng sở tại sẽ đồng hành, chăm chút từng chi tiết trong suốt hành trình của bạn.',
  },
  {
    code: '02',
    title: 'Dịch Vụ Chuẩn Mực Hàng Đầu',
    desc: 'Trải nghiệm an tâm trọn vẹn với kế hoạch bảo vệ chuyến đi, dịch vụ đưa đón tiện nghi và hỗ trợ tận tâm 24/7.',
  },
  {
    code: '03',
    title: 'Thiết Kế Hành Trình Khác Biệt',
    desc: 'Lịch trình trọn gói giàu trải nghiệm văn hóa, cân đối thời gian khám phá và nghỉ ngơi với mức giá hợp lý nhất.',
  },
];

export default function PremiumExperience() {
  return (
    <section className="pe-section" aria-label="Trải nghiệm cao cấp WWWTravel">
      <div className="pe-inner-wide">
        <div className="pe-header">
          <span className="pe-eyebrow">TRẢI NGHIỆM ĐẶC QUYỀN</span>
          <h2>Trải Nghiệm Cao Cấp Cùng WWWTravel</h2>
          <p>Dẫn Dắt Bởi Chuyên Gia, Hoàn Thiện Qua Từng Hành Trình Của Du Khách.</p>
        </div>

        <div className="pe-grid">
          {features.map((f) => (
            <article key={f.code} className="pe-card">
              <div className="pe-card-top">
               
                <span className="pe-code">{f.code}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>

        <div className="pe-footer-cta">
          <Link to="/why-collette" className="pe-link-btn">
            Tìm hiểu vì sao chọn chúng tôi →
          </Link>
        </div>
      </div>
    </section>
  );
}