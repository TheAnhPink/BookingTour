import axiosClient from './axiosClient';

export const searchApi = {
  
  getSuggestions(q, limit = 5) {
    return axiosClient.get('/tim-kiem/goi-y', {
      params: { q, limit },
    });
  },


  searchAll(params = {}) {
    return axiosClient.get('/tim-kiem', { params });
  },
};