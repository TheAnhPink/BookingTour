import axiosClient from './axiosClient';
import { Tour } from '../types/tourTypes';
import { PageResponse } from '../types/apiTypes';

// gọi API lấy danh sách tour, param nào undefined thì axios tự bỏ
export const getTourAPI = async (params: any) => {
  const resp = await axiosClient.get<PageResponse<Tour>>('/tour', { params });
  return resp.data;
};