import axiosClient from '../axiosClient';

const BASE = '/admin/users';

export const adminUserApi = {
  getUsers: async ({
    tuKhoa,
    vaiTro,
    trangThai,
    trang = 0,
    size = 10,
  }: {
    tuKhoa?: string;
    vaiTro?: string;
    trangThai?: string;
    trang?: number;
    size?: number;
  } = {}) => {
    const params: Record<string, any> = { trang, size };
    if (tuKhoa && tuKhoa.trim()) params.tuKhoa = tuKhoa.trim();
    if (vaiTro) params.vaiTro = vaiTro;
    if (trangThai !== '' && trangThai !== undefined) params.trangThai = trangThai;
    const res = await axiosClient.get(BASE, { params });
    return res.data;
  },

  createUser: async (payload: any) => {
    const res = await axiosClient.post(BASE, payload);
    return res.data;
  },

  updateUser: async (maNguoiDung: number, payload: any) => {
    const res = await axiosClient.put(`${BASE}/${maNguoiDung}`, payload);
    return res.data;
  },

  toggleStatus: async (maNguoiDung: number) => {
    const res = await axiosClient.put(`${BASE}/${maNguoiDung}/trang-thai`);
    return res.data;
  },

  deleteUser: async (maNguoiDung: number) => {
    const res = await axiosClient.delete(`${BASE}/${maNguoiDung}`);
    return res.data;
  },
};
