export default function StyleInfoBar({ groupSize, activityLevel, whatToExpect }) {
    return (
        <div className="quick-info-bar">
            <div className="container quick-info-grid">
                <div className="info-item">
                    <span className="info-label">QUY MÔ ĐOÀN</span>
                    <span className="info-value">{groupSize}</span>
                </div>
                <div className="info-item">
                    <span className="info-label">MỨC ĐỘ VẬN ĐỘNG</span>
                    <span className="info-value">{activityLevel}</span>
                </div>
                <div className="info-item">
                    <span className="info-label">TRẢI NGHIỆM NỔI BẬT</span>
                    <span className="info-value">{whatToExpect}</span>
                </div>
            </div>
        </div>
    );
}