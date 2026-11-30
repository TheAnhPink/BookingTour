import axiosClient from '../axiosClient';

export const dealApi = {
    getActiveDeals: () => axiosClient.get('/khuyen-mai/active'), 
};