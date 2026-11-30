import '../../styles/deals.css';

const PEACE_FEATURES = [
  {
    code: '01',
    title: 'Chính Sách Bảo Vệ Chuyến Đi Linh Hoạt',
    desc: 'An tâm thay đổi kế hoạch với chính sách hỗ trợ hủy hoặc dời lịch linh hoạt trước giờ khởi hành.',
  },
  {
    code: '02',
    title: 'Dịch Vụ Đưa Đón Tiện Nghi Tận Nơi',
    desc: 'Hỗ trợ kết nối đưa đón chu đáo giúp hành trình của bạn bắt đầu nhẹ nhàng và thoải mái.',
  },
  {
    code: '03',
    title: 'Hỗ Trợ Khẩn Cấp 24/7 Mọi Lúc Mọi Nơi',
    desc: 'Đội ngũ điều hành luôn sẵn sàng đồng hành và giải đáp kịp thời trong suốt chuyến đi.',
  },
  {
    code: '04',
    title: 'Dẫn Dắt Bởi Chuyên Gia Bản Địa',
    desc: 'Trải nghiệm chiều sâu văn hóa cùng hướng dẫn viên am hiểu từng điểm đến.',
  },
];

export default function PeaceOfMind() {
  return (
    <section className="dl-section dl-peace-section" aria-label="An tâm đồng hành">
      <div className="dl-container">
        <div className="dl-peace-head">
          <span className="dl-kicker">CAM KẾT ĐỒNG HÀNH</span>
          <h2>An Tâm Trọn Vẹn Trên Mọi Hành Trình</h2>
          <p>
            Với chính sách hỗ trợ linh hoạt trước khởi hành, dịch vụ đưa đón chu đáo và tổng đài hỗ trợ 24/7, bạn có thể toàn tâm tận hưởng từng khoảnh khắc đáng nhớ.
          </p>
        </div>

        <div className="dl-peace-grid">
          {PEACE_FEATURES.map((item) => (
            <article key={item.code} className="dl-peace-card">
              <div className="dl-peace-top">
                
                <span className="dl-peace-code">{item.code}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}