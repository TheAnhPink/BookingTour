import axiosClient from '../axiosClient';

export const adminTourApi = {
  getTours: async ({
    tenTim,
    trangThai,
    trang = 0,
    size = 10,
  }: {
    tenTim?: string;
    trangThai?: string;
    trang?: number;
    size?: number;
  } = {}) => {
    const params: Record<string, any> = { trang, size };
    if (tenTim && tenTim.trim()) params.tenTim = tenTim.trim();
    if (trangThai) params.trangThai = trangThai;
    const res = await axiosClient.get('/admin/tours', { params });
    return res.data;
  },

  getLoaiTours: async () => {
    const res = await axiosClient.get('/loai-tour');
    return res.data;
  },

  getKhachSans: async () => {
    const res = await axiosClient.get('/khach-san');
    return res.data;
  },

  createTour: async (payload: any) => {
    const res = await axiosClient.post('/admin/tours', payload);
    return res.data;
  },

  updateTour: async (maTour: number, payload: any) => {
    const res = await axiosClient.put(`/admin/tours/${maTour}`, payload);
    return res.data;
  },

  deleteTour: async (maTour: number) => {
    const res = await axiosClient.delete(`/admin/tours/${maTour}`);
    return res.data;
  },

  getLichTrinhs: async (maTour: number) => {
    const res = await axiosClient.get(`/admin/tours/${maTour}/lich-trinh`);
    return res.data;
  },

  createLichTrinh: async (maTour: number, payload: any) => {
    const res = await axiosClient.post(`/admin/tours/${maTour}/lich-trinh`, payload);
    return res.data;
  },

  updateLichTrinh: async (maLichTrinh: number, payload: any) => {
    const res = await axiosClient.put(`/admin/lich-trinh/${maLichTrinh}`, payload);
    return res.data;
  },

  deleteLichTrinh: async (maLichTrinh: number) => {
    const res = await axiosClient.delete(`/admin/lich-trinh/${maLichTrinh}`);
    return res.data;
  },

  getLichKhoiHanhs: async (maTour: number) => {
    const res = await axiosClient.get(`/admin/lich-khoi-hanh/tour/${maTour}`);
    return res.data;
  },

  createLichKhoiHanh: async (payload: any) => {
    const res = await axiosClient.post('/admin/lich-khoi-hanh', payload);
    return res.data;
  },

  updateLichKhoiHanh: async (maLichKhoiHanh: number, payload: any) => {
    const res = await axiosClient.put(`/admin/lich-khoi-hanh/${maLichKhoiHanh}`, payload);
    return res.data;
  },

  deleteLichKhoiHanh: async (maLichKhoiHanh: number) => {
    const res = await axiosClient.delete(`/admin/lich-khoi-hanh/${maLichKhoiHanh}`);
    return res.data;
  },

  uploadImage: async (file: any) => {
    // FormData là đối tượng dùng để đóng gói dữ liệu gửi lên Be theo dạng multipart/form-data
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.post('/admin/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    });
    return res.data;
  },
};
