import axiosClient from './axiosClient';

export async function apiGuiTinNhanAI(noiDung, lichSu = [], daDangNhap = false, tenNguoiDung = '') {
    const res = await axiosClient.post(
        '/public/ai-chat',
        {
            message: noiDung,
            history: lichSu,
            daDangNhap,
            tenNguoiDung: tenNguoiDung || '',
        },
        { timeout: 20000 }
    );
    return {
        reply: res.data?.reply || '',
        suggestedTours: Array.isArray(res.data?.suggestedTours) ? res.data.suggestedTours : [],
        yeuCauDangNhap: Boolean(res.data?.yeuCauDangNhap),
    };
}
