import axiosClient from '../axiosClient';

export const homeApi = {
    getBanner: () => axiosClient.get('/home/banner'),
    getFeaturedTours: () => axiosClient.get('/home/featured-tours'),
    getLatestReviews: () => axiosClient.get('/home/latest-reviews'),
    getActiveDeals: () => axiosClient.get('/home/active-deals'),
};