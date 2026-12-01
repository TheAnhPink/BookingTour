import axiosClient from './axiosClient';

export interface KetQuaGoiYTimKiem {
  deals: any[];
  tours: any[];
  loaiTours: any[];
}

export async function apiGoiYTimKiem(
  tuKhoa: string,
  gioiHan = 5
): Promise<KetQuaGoiYTimKiem> {
  const res = await axiosClient.get('/tim-kiem/goi-y', {
    params: { q: tuKhoa, limit: gioiHan },
  });
  const data = res?.data || {};
  return {
    deals: Array.isArray(data.deals) ? data.deals : [],
    tours: Array.isArray(data.tours) ? data.tours : [],
    loaiTours: Array.isArray(data.loaiTours) ? data.loaiTours : [],
  };
}
