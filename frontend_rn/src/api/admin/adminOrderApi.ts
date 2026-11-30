import axiosClient from '../axiosClient';

const BASE = '/admin/don-hang';

export const adminOrderApi = {
  getOrders: async ({
    tuKhoa,
    trangThai,
    daHoanTien,
    trang = 0,
    size = 10,
  }: {
    tuKhoa?: string;
    trangThai?: string;
    daHoanTien?: string;
    trang?: number;
    size?: number;
  } = {}) => {
    const params: Record<string, any> = { trang, size };
    if (tuKhoa && tuKhoa.trim()) params.tuKhoa = tuKhoa.trim();
    if (trangThai) params.trangThai = trangThai;
    if (daHoanTien !== '' && daHoanTien !== undefined) params.daHoanTien = daHoanTien;
    const res = await axiosClient.get(BASE, { params });
    return res.data;
  },

  getOrderDetail: async (maDonHang: number) => {
    const res = await axiosClient.get(`${BASE}/${maDonHang}`);
    return res.data;
  },

  cancelOrder: async (maDonHang: number, payload: any) => {
    const res = await axiosClient.put(`${BASE}/${maDonHang}/huy`, payload);
    return res.data;
  },

  confirmRefund: async (maDonHang: number) => {
    const res = await axiosClient.put(`${BASE}/${maDonHang}/hoan-tien`);
    return res.data;
  },
};
