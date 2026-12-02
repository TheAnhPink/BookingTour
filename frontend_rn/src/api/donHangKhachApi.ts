import axiosClient from './axiosClient';

export async function apiLayDonHangCuaToi(trangThai?: string) {
  const params = trangThai && trangThai !== 'ALL' ? { trangThai } : undefined;
  const res = await axiosClient.get('/customer/don-hang', { params });
  return Array.isArray(res.data) ? res.data : [];
}

export async function apiChiTietDonHangCuaToi(maDonHang: number) {
  const res = await axiosClient.get(`/customer/don-hang/${maDonHang}`);
  return res.data;
}

export async function apiHuyDonHangCuaToi(maDonHang: number, duLieu: any) {
  const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/huy`, duLieu);
  return res.data;
}

export async function apiDoiLichDonHang(maDonHang: number, duLieu: any) {
  const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/doi-lich`, duLieu);
  return res.data;
}

export async function apiGuiDanhGiaDonHang(
  maDonHang: number,
  duLieu: { soSao: number; binhLuan: string }
) {
  const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/danh-gia`, duLieu);
  return res.data;
}

export async function apiCapNhatDanhGiaDonHang(
  maDonHang: number,
  duLieu: { soSao: number; binhLuan: string }
) {
  const res = await axiosClient.put(`/customer/don-hang/${maDonHang}/danh-gia`, duLieu);
  return res.data;
}
