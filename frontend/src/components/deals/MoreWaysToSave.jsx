import { useState } from 'react';
import '../../styles/deals.css';

export default function MoreWaysToSave() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="dl-save-banner" aria-label="Đăng ký nhận ưu đãi">
      <div className="dl-container">
        <div className="dl-save-box">
          <div className="dl-save-copy">
            <span className="dl-save-kicker">ĐỪNG BỎ LỠ KHUYẾN MÃI MỚI</span>
            <h2>Thêm Nhiều Cách Tiết Kiệm Cho Hành Trình Của Bạn</h2>
            <p>
              Nhận thông báo sớm về các chương trình ưu đãi theo mùa, mã giảm giá đặc biệt và gợi ý hành trình mới qua email.
            </p>
          </div>

          <div className="dl-save-form-wrap">
            {submitted ? (
              <div className="dl-save-success">
                ✓ Đăng ký thành công! Chúng tôi sẽ gửi thông tin ưu đãi mới nhất đến email của bạn.
              </div>
            ) : (
              <form className="dl-save-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  placeholder="Nhập địa chỉ email của bạn..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Địa chỉ email nhận ưu đãi"
                />
                <button type="submit" className="dl-btn-green">
                  Đăng Ký Nhận Ưu Đãi
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}