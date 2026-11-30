import axiosClient from './axiosClient';

export const gioHangApi = {
    // Lấy danh sách tour trong giỏ hàng (lưu theo HttpSession)
    getGioHang: async () => {
        const res = await axiosClient.get('/gio-hang');
        return res.data;
    },

    // Thêm lịch khởi hành vào giỏ hàng
    themVaoGio: async ({ maLichKhoiHanh, soLuongNguoiLon = 1, soLuongTreEm = 0, soLuongEmBe = 0 }) => {
        const res = await axiosClient.post('/gio-hang', {
            maLichKhoiHanh,
            soLuongNguoiLon,
            soLuongTreEm,
            soLuongEmBe,
        });
        return res.data;
    },

    // Cập nhật số lượng khách của một lịch khởi hành trong giỏ
    capNhatSoLuong: async (maLichKhoiHanh, payload) => {
        const res = await axiosClient.put(`/gio-hang/${maLichKhoiHanh}`, payload);
        return res.data;
    },

    // Xóa một mục khỏi giỏ
    xoaKhoiGio: async (maLichKhoiHanh) => {
        const res = await axiosClient.delete(`/gio-hang/${maLichKhoiHanh}`);
        return res.data;
    },

    // Xóa sạch giỏ hàng
    xoaSachGio: async () => {
        await axiosClient.delete('/gio-hang');
        return [];
    },
};
