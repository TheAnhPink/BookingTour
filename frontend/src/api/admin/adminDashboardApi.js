import axiosClient from '../axiosClient';

export const adminDashboardApi = {
    // Lấy dữ liệu tổng quan và thống kê theo năm
    getDashboard: async (nam) => {
        const params = {};
        if (nam) params.nam = nam;
        const res = await axiosClient.get('/admin/dashboard', { params });
        return res.data;
    },
};
