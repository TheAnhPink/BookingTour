import axiosClient from '../axiosClient';

export const tourApi = {
    // Endpoint của bạn là /api/tour (số ít), không phải /api/tours
    getTours: (params) => axiosClient.get('/tour', { params }),
    getTourById: (id) => axiosClient.get(`/tour/${id}`),
     getChiTietTour: (maTour) => {
        return axiosClient.get(`/tour/${maTour}`);
    }
};
