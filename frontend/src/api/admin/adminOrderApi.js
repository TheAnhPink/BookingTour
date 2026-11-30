import axiosClient from '../axiosClient';

const BASE = '/admin/don-hang';

export const adminOrderApi = {
    // Lấy danh sách đơn đặt tour có tìm kiếm, lọc và phân trang
    getOrders: async ({ tuKhoa, trangThai, daHoanTien, trang = 0, size = 10 } = {}) => {
        const params = { trang, size };
        if (tuKhoa && tuKhoa.trim()) params.tuKhoa = tuKhoa.trim();
        if (trangThai) params.trangThai = trangThai;
        if (daHoanTien !== '' && daHoanTien !== null && daHoanTien !== undefined) {
            params.daHoanTien = daHoanTien;
        }
        const res = await axiosClient.get(BASE, { params });
        return res.data;
    },

    // Lấy chi tiết một đơn đặt tour
    getOrderDetail: async (maDonHang) => {
        const res = await axiosClient.get(`${BASE}/${maDonHang}`);
        return res.data;
    },

    // Hủy đơn đặt tour
    cancelOrder: async (maDonHang, payload) => {
        const res = await axiosClient.put(`${BASE}/${maDonHang}/huy`, payload);
        return res.data;
    },

    // Xác nhận đã hoàn tiền cho đơn đã hủy
    confirmRefund: async (maDonHang) => {
        const res = await axiosClient.put(`${BASE}/${maDonHang}/hoan-tien`);
        return res.data;
    },
};
