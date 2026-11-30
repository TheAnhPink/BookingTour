import axiosClient from '../axiosClient';

const BASE = '/admin/khuyen-mai';

export const adminPromotionApi = {
  getPromotions: async ({
    tuKhoa,
    loaiGiamGia,
    trangThai,
    trang = 0,
    size = 10,
  }: {
    tuKhoa?: string;
    loaiGiamGia?: string;
    trangThai?: string;
    trang?: number;
    size?: number;
  } = {}) => {
    const params: Record<string, any> = { trang, size };
    if (tuKhoa && tuKhoa.trim()) params.tuKhoa = tuKhoa.trim();
    if (loaiGiamGia) params.loaiGiamGia = loaiGiamGia;
    if (trangThai !== '' && trangThai !== undefined) params.trangThai = trangThai;
    const res = await axiosClient.get(BASE, { params });
    return res.data;
  },

  createPromotion: async (payload: any) => {
    const res = await axiosClient.post(BASE, payload);
    return res.data;
  },

  updatePromotion: async (maKhuyenMai: number, payload: any) => {
    const res = await axiosClient.put(`${BASE}/${maKhuyenMai}`, payload);
    return res.data;
  },

  toggleStatus: async (maKhuyenMai: number) => {
    const res = await axiosClient.put(`${BASE}/${maKhuyenMai}/trang-thai`);
    return res.data;
  },

  deletePromotion: async (maKhuyenMai: number) => {
    const res = await axiosClient.delete(`${BASE}/${maKhuyenMai}`);
    return res.data;
  },
};
