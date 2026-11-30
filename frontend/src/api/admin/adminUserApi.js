import axiosClient from '../axiosClient';

export const adminUserApi = {
    getUsers: async (params) => {
        const res = await axiosClient.get('/admin/users', { params });
        return res.data;
    },
    getUserById: async (maNguoiDung) => {
        const res = await axiosClient.get(`/admin/users/${maNguoiDung}`);
        return res.data;
    },
    createUser: async (data) => {
        const res = await axiosClient.post('/admin/users', data);
        return res.data;
    },
    updateUser: async (maNguoiDung, data) => {
        const res = await axiosClient.put(`/admin/users/${maNguoiDung}`, data);
        return res.data;
    },
    toggleStatus: async (maNguoiDung) => {
        const res = await axiosClient.put(`/admin/users/${maNguoiDung}/trang-thai`);
        return res.data;
    },
    deleteUser: async (maNguoiDung) => {
        const res = await axiosClient.delete(`/admin/users/${maNguoiDung}`);
        return res.data;
    },
};
