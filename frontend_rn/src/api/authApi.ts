import axiosClient from './axiosClient';

export interface DangNhapData {
  dinhDanh: string;
  matKhau: string;
}

export interface DangKyData {
  hoTen: string;
  email: string;
  matKhau: string;
  soDienThoai: string;
  ngaySinh: string; // YYYY-MM-DD
  cccdHoChieu: string;
}

export const apiDangNhap = (data: DangNhapData) => axiosClient.post('/auth/dang-nhap', data);
export const apiDangKy = (data: DangKyData) => axiosClient.post('/auth/dang-ky', data);
export const apiDangXuat = () => axiosClient.post('/auth/dang-xuat');
export const apiLayCaNhan = () => axiosClient.get('/auth/me');