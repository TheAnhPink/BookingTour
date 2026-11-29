import axiosClient from './axiosClient';

// Lấy giỏ hàng
export const apiLayGioHang = async () => {
  const resp = await axiosClient.get('/gio-hang');
  return resp.data;
};

// Thêm vào giỏ (truyền vào object chứa mã lịch và số lượng)
export const apiThemVaoGio = async (data: any) => {
  const resp = await axiosClient.post('/gio-hang', data);
  return resp.data;
};

// Cập nhật số lượng
export const apiCapNhatSoLuong = async (maLichKhoiHanh: number, data: any) => {
  const resp = await axiosClient.put(`/gio-hang/${maLichKhoiHanh}`, data);
  return resp.data;
};

// Xóa khỏi giỏ
export const apiXoaKhoiGio = async (maLichKhoiHanh: number) => {
  const resp = await axiosClient.delete(`/gio-hang/${maLichKhoiHanh}`);
  return resp.data;
};