import axiosClient from './axiosClient';
import { Tour } from '../types/tourTypes';
import { PageResponse } from '../types/apiTypes';

// gọi API lấy danh sách tour, tham số nào undefined thì axios tự bỏ
export const getTourAPI = async (thamSo: any) => {
  const ketQua = await axiosClient.get<PageResponse<Tour>>('/tour', { params: thamSo });
  return ketQua.data;
};