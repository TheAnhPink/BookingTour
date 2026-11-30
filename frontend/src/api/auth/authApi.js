import axiosClient, { AUTH_TOKEN_KEY } from '../axiosClient';

export { AUTH_TOKEN_KEY };

// Phân tích lỗi từ Backend: tách riêng lỗi @Valid theo từng ô nhập (Map<field, message>) và lỗi chung
export function parseAuthError(err, fallback = 'Yêu cầu xác thực không thành công.') {
    const status = err?.response?.status;
    const data = err?.response?.data;

    if (status === 401) {
        return {
            fieldErrors: {},
            message: data?.message || 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
        };
    }

    // Lỗi @Valid từ GlobalExceptionHandler trả về Map<String, String> (không có trường message/error)
    if (status === 400 && data && typeof data === 'object' && !data.message && !data.error) {
        const mapped = { ...data };
        // Gắn lỗi @AssertTrue isDu18Tuoi() vào dưới ô Ngày sinh
        if (mapped.du18Tuoi && !mapped.ngaySinh) {
            mapped.ngaySinh = mapped.du18Tuoi;
        }
        return {
            fieldErrors: mapped,
            message: 'Vui lòng kiểm tra lại các thông tin bị báo lỗi bên dưới.',
        };
    }

    const message =
        data?.message ||
        (typeof data === 'string' && data.trim() ? data : null) ||
        err?.message ||
        fallback;

    return { fieldErrors: {}, message };
}

export const authApi = {
    async dangNhap(payload) {
        const res = await axiosClient.post('/auth/dang-nhap', payload);
        return res.data;
    },
    async dangKy(payload) {
        const res = await axiosClient.post('/auth/dang-ky', payload);
        return res.data;
    },
    async getMe(token) {
        const config = token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined;
        const res = await axiosClient.get('/auth/me', config);
        return res.data;
    },
    async capNhatHoSo(payload) {
        const res = await axiosClient.put('/auth/me', payload);
        return res.data;
    },
    async doiMatKhau(payload) {
        const res = await axiosClient.post('/auth/doi-mat-khau', payload);
        return res.data;
    },
    async dangXuat(token) {
        const config = token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined;
        const res = await axiosClient.post('/auth/dang-xuat', null, config);
        return res.data;
    },
};
