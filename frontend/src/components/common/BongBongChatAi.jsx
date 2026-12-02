import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, X, Send, RotateCcw, Sparkles, LogIn } from 'lucide-react';
import { apiGuiTinNhanAI } from '../../api/troLyAiApi';
import { useAuth } from '../../context/AuthContext';

const TIN_NHAN_CHAO = {
    id: 'welcome',
    role: 'assistant',
    content:
        'Xin chào! Mình là trợ lý AI WWWTravel. Bạn có thể hỏi mình về gợi ý tour theo nhu cầu, khuyến mãi hiện có hoặc chính sách hủy tour và thanh toán nhé.',
};

const CAU_HOI_GOI_Y = [
    'Gợi ý tour biển đẹp',
    'Hiện có khuyến mãi gì?',
    'Chính sách hủy tour thế nào?',
];

const dinhDangTien = (gia) => `${Number(gia || 0).toLocaleString('vi-VN')} đ`;

export default function BongBongChatAi() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [dangMo, setDangMo] = useState(false);
    const [noiDungNhap, setNoiDungNhap] = useState('');
    const [dangGui, setDangGui] = useState(false);
    const [danhSachTin, setDanhSachTin] = useState([TIN_NHAN_CHAO]);
    const cuoiKhungRef = useRef(null);

    useEffect(() => {
        if (dangMo) {
            cuoiKhungRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [danhSachTin, dangGui, dangMo]);

    const lamMoi = () => {
        setDanhSachTin([TIN_NHAN_CHAO]);
        setNoiDungNhap('');
    };

    const moDangNhap = () => {
        setDangMo(false);
        window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { tab: 'login' } }));
    };

    const moChiTietTour = (maTour) => {
        setDangMo(false);
        navigate(`/tour/${maTour}`);
    };

    const xuLyDatTour = (tour) => {
        if (!user) {
            setDanhSachTin((prev) => [
                ...prev,
                {
                    id: `login-${Date.now()}`,
                    role: 'assistant',
                    content: `Để đặt "${tour.tenTour}", bạn cần đăng nhập tài khoản trước nhé! Nếu chưa đăng nhập, bạn vẫn có thể bấm "Xem chi tiết" để thêm tour vào giỏ hàng trước.`,
                    yeuCauDangNhap: true,
                },
            ]);
            return;
        }
        moChiTietTour(tour.maTour);
    };

    const guiTinNhan = async (mau) => {
        const vanBan = String(mau ?? noiDungNhap).trim();
        if (!vanBan || dangGui) return;

        const tinKhach = {
            id: `u-${Date.now()}`,
            role: 'user',
            content: vanBan,
        };

        const lichSuGuiLen = danhSachTin
            .filter((m) => m.id !== 'welcome')
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content }));

        setDanhSachTin((prev) => [...prev, tinKhach]);
        if (mau == null) setNoiDungNhap('');
        setDangGui(true);

        try {
            const data = await apiGuiTinNhanAI(vanBan, lichSuGuiLen, Boolean(user), user?.hoTen);
            setDanhSachTin((prev) => [
                ...prev,
                {
                    id: `a-${Date.now()}`,
                    role: 'assistant',
                    content: data.reply || 'Mình chưa rõ ý bạn, bạn hỏi cụ thể hơn giúp mình nhé!',
                    suggestedTours: data.suggestedTours,
                    yeuCauDangNhap: data.yeuCauDangNhap,
                },
            ]);
        } catch {
            setDanhSachTin((prev) => [
                ...prev,
                {
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    content: 'Xin lỗi, trợ lý AI đang tạm bận. Bạn thử gửi lại sau ít giây nhé!',
                },
            ]);
        } finally {
            setDangGui(false);
        }
    };

    return (
        <>
            {!dangMo && (
                <button
                    type="button"
                    onClick={() => setDangMo(true)}
                    aria-label="Mở trợ lý AI"
                    style={{
                        position: 'fixed',
                        right: 22,
                        bottom: 24,
                        zIndex: 1200,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 18px',
                        borderRadius: 999,
                        border: 'none',
                        background: 'linear-gradient(135deg, #102C40 0%, #005a8c 100%)',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: 14,
                        boxShadow: '0 10px 25px rgba(16, 44, 64, 0.32)',
                        cursor: 'pointer',
                    }}
                >
                    <Sparkles size={18} />
                    <span>Trợ lý AI</span>
                </button>
            )}

            {dangMo && (
                <div
                    role="dialog"
                    aria-label="Trợ lý AI Booking Tour"
                    style={{
                        position: 'fixed',
                        right: 20,
                        bottom: 20,
                        zIndex: 1250,
                        width: 'min(390px, calc(100vw - 24px))',
                        height: 'min(560px, calc(100vh - 40px))',
                        background: '#ffffff',
                        borderRadius: 16,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 18px 45px rgba(15, 23, 42, 0.25)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: '12px 14px',
                            background: 'linear-gradient(135deg, #102C40 0%, #005a8c 100%)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <MessageCircle size={19} />
                            <div>
                                <div style={{ fontWeight: 700, fontSize: 14.5 }}>Trợ lý AI WWWTravel</div>
                                <div style={{ fontSize: 11.5, opacity: 0.85 }}>
                                    Tư vấn tour, khuyến mãi & chính sách
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <button
                                type="button"
                                onClick={lamMoi}
                                title="Bắt đầu cuộc trò chuyện mới"
                                style={nutHeader}
                            >
                                <RotateCcw size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setDangMo(false)}
                                title="Đóng"
                                style={nutHeader}
                            >
                                <X size={17} />
                            </button>
                        </div>
                    </div>

                    {/* Noi dung tin nhan */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: 12,
                            background: '#f8fafc',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 10,
                        }}
                    >
                        {danhSachTin.map((tin) => {
                            const laKhach = tin.role === 'user';
                            return (
                                <div
                                    key={tin.id}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: laKhach ? 'flex-end' : 'flex-start',
                                        gap: 6,
                                    }}
                                >
                                    <div
                                        style={{
                                            maxWidth: '88%',
                                            padding: '9px 12px',
                                            borderRadius: 12,
                                            fontSize: 13.5,
                                            lineHeight: 1.5,
                                            whiteSpace: 'pre-line',
                                            background: laKhach ? '#005a8c' : '#ffffff',
                                            color: laKhach ? '#ffffff' : '#0f172a',
                                            border: laKhach ? 'none' : '1px solid #e2e8f0',
                                        }}
                                    >
                                        {tin.content}
                                    </div>

                                    {tin.yeuCauDangNhap && !user && (
                                        <button
                                            type="button"
                                            onClick={moDangNhap}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 6,
                                                padding: '7px 12px',
                                                borderRadius: 8,
                                                border: 'none',
                                                background: '#0f172a',
                                                color: '#ffffff',
                                                fontSize: 12.5,
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <LogIn size={14} />
                                            <span>Đăng nhập ngay</span>
                                        </button>
                                    )}

                                    {Array.isArray(tin.suggestedTours) && tin.suggestedTours.length > 0 && (
                                        <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            {tin.suggestedTours.map((tour) => (
                                                <div
                                                    key={tour.maTour}
                                                    style={{
                                                        background: '#ffffff',
                                                        border: '1px solid #e2e8f0',
                                                        borderRadius: 10,
                                                        padding: 9,
                                                        display: 'flex',
                                                        gap: 10,
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    {tour.hinhAnhChinh && (
                                                        <img
                                                            src={tour.hinhAnhChinh}
                                                            alt={tour.tenTour}
                                                            style={{
                                                                width: 64,
                                                                height: 52,
                                                                borderRadius: 7,
                                                                objectFit: 'cover',
                                                                flexShrink: 0,
                                                            }}
                                                        />
                                                    )}
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div
                                                            style={{
                                                                fontSize: 12.5,
                                                                fontWeight: 700,
                                                                color: '#0f172a',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                whiteSpace: 'nowrap',
                                                            }}
                                                        >
                                                            {tour.tenTour}
                                                        </div>
                                                        <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                                            {tour.diemDen} ·{' '}
                                                            <strong style={{ color: '#dc2626' }}>
                                                                {dinhDangTien(tour.giaNguoiLon)}
                                                            </strong>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => moChiTietTour(tour.maTour)}
                                                                style={{
                                                                    padding: '4px 8px',
                                                                    borderRadius: 6,
                                                                    border: '1px solid #cbd5e1',
                                                                    background: '#ffffff',
                                                                    color: '#0f172a',
                                                                    fontSize: 11.5,
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                }}
                                                            >
                                                                Xem chi tiết
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => xuLyDatTour(tour)}
                                                                style={{
                                                                    padding: '4px 8px',
                                                                    borderRadius: 6,
                                                                    border: 'none',
                                                                    background: '#005a8c',
                                                                    color: '#ffffff',
                                                                    fontSize: 11.5,
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                }}
                                                            >
                                                                Đặt tour
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {dangGui && (
                            <div style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic' }}>
                                Trợ lý AI đang tìm thông tin...
                            </div>
                        )}
                        <div ref={cuoiKhungRef} />
                    </div>

                    {/* Cau hoi goi y nhanh */}
                    {danhSachTin.length <= 2 && (
                        <div
                            style={{
                                padding: '6px 10px',
                                background: '#ffffff',
                                borderTop: '1px solid #f1f5f9',
                                display: 'flex',
                                gap: 6,
                                flexWrap: 'wrap',
                            }}
                        >
                            {CAU_HOI_GOI_Y.map((q) => (
                                <button
                                    key={q}
                                    type="button"
                                    onClick={() => guiTinNhan(q)}
                                    style={{
                                        padding: '5px 9px',
                                        borderRadius: 999,
                                        border: '1px solid #cbd5e1',
                                        background: '#f8fafc',
                                        color: '#334155',
                                        fontSize: 11.5,
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* O nhap tin nhan */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            guiTinNhan();
                        }}
                        style={{
                            padding: 10,
                            background: '#ffffff',
                            borderTop: '1px solid #e2e8f0',
                            display: 'flex',
                            gap: 8,
                        }}
                    >
                        <input
                            type="text"
                            value={noiDungNhap}
                            onChange={(e) => setNoiDungNhap(e.target.value)}
                            placeholder="Hỏi về tour, ưu đãi, chính sách..."
                            disabled={dangGui}
                            style={{
                                flex: 1,
                                padding: '9px 12px',
                                borderRadius: 10,
                                border: '1px solid #cbd5e1',
                                fontSize: 13.5,
                                outline: 'none',
                            }}
                        />
                        <button
                            type="submit"
                            disabled={dangGui || !noiDungNhap.trim()}
                            aria-label="Gửi tin nhắn"
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                border: 'none',
                                background: '#005a8c',
                                color: '#ffffff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                opacity: dangGui || !noiDungNhap.trim() ? 0.5 : 1,
                            }}
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}

const nutHeader = {
    width: 30,
    height: 30,
    borderRadius: 8,
    border: 'none',
    background: 'rgba(255,255,255,0.16)',
    color: '#ffffff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
};
