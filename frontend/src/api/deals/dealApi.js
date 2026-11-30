import axiosClient from '../axiosClient';

export const dealApi = {
    getActiveDeals: () => axiosClient.get('/khuyen-mai/active'), // <-- Đổi sang API mới
};