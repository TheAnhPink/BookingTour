import axiosClient from '../axiosClient';

export const reviewApi = {
    getByTour: (maTour) => axiosClient.get(`/danh-gia/tour/${maTour}`),
};