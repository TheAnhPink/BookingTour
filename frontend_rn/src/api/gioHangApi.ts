import axiosClient from './axiosClient';

export const apiLayGioHang = async () => {
  const resp = await axiosClient.get('/gio-hang');
  return resp.data;
};

export const apiThemVaoGio = async (data: any) => {
  const resp = await axiosClient.post('/gio-hang', data);
  return resp.data;
};

export const apiCapNhatSoLuong = async (maLichKhoiHanh: number, data: any) => {
  const resp = await axiosClient.put(`/gio-hang/${maLichKhoiHanh}`, data);
  return resp.data;
};

export const apiXoaKhoiGio = async (maLichKhoiHanh: number) => {
  const resp = await axiosClient.delete(`/gio-hang/${maLichKhoiHanh}`);
  return resp.data;
};

export const apiXoaSachGio = async () => {
  await axiosClient.delete('/gio-hang');
  return [];
};
