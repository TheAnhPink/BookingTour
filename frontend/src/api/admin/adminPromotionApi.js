import axiosClient from '../axiosClient';

const BASE = '/admin/khuyen-mai';

export const adminPromotionApi = {
    // Lấy danh sách khuyến mãi có tìm kiếm, lọc và phân trang
    getPromotions: async ({ tuKhoa, loaiGiamGia, trangThai, trang = 0, size = 10 } = {}) => {
        const params = { trang, size };
        if (tuKhoa && tuKhoa.trim()) params.tuKhoa = tuKhoa.trim();
        if (loaiGiamGia) params.loaiGiamGia = loaiGiamGia;
        if (trangThai !== '' && trangThai !== null && trangThai !== undefined) {
            params.trangThai = trangThai;
        }
        const res = await axiosClient.get(BASE, { params });
        return res.data;
    },

    // Lấy chi tiết một khuyến mãi
    getPromotionById: async (maKhuyenMai) => {
        const res = await axiosClient.get(`${BASE}/${maKhuyenMai}`);
        return res.data;
    },

    // Thêm khuyến mãi mới
    createPromotion: async (payload) => {
        const res = await axiosClient.post(BASE, payload);
        return res.data;
    },

    // Cập nhật thông tin khuyến mãi
    updatePromotion: async (maKhuyenMai, payload) => {
        const res = await axiosClient.put(`${BASE}/${maKhuyenMai}`, payload);
        return res.data;
    },

    // Bật hoặc tắt trạng thái khuyến mãi
    toggleStatus: async (maKhuyenMai) => {
        const res = await axiosClient.put(`${BASE}/${maKhuyenMai}/trang-thai`);
        return res.data;
    },

    // Xóa khuyến mãi
    deletePromotion: async (maKhuyenMai) => {
        const res = await axiosClient.delete(`${BASE}/${maKhuyenMai}`);
        return res.data;
    },
};
