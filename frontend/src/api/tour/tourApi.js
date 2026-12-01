import axiosClient from '../axiosClient';

export const tourApi = {
    getTours: (params) => axiosClient.get('/tour', { params }),
    getTourById: (id) => axiosClient.get(`/tour/${id}`),
    getChiTietTour: (maTour) => {
        return axiosClient.get(`/tour/${maTour}`);
    },
    getFeelingRecommendations: (message) => {
        return axiosClient.post('/tour/ai-feeling', { message });
    },
};