import axiosClient from '../axiosClient'; 
export const loaiTourApi = {
  getAll: () => axiosClient.get('/loai-tour'),
  getById: (maLoaiTour) => axiosClient.get(`/loai-tour/${maLoaiTour}`),
};