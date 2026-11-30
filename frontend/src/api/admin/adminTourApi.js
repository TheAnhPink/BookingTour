import axiosClient from '../axiosClient';

export const adminTourApi = {
    // Tour
    getTours: async (params) => {
        const res = await axiosClient.get('/admin/tours', { params });
        return res.data;
    },
    getTourById: async (maTour) => {
        const res = await axiosClient.get(`/admin/tours/${maTour}`);
        return res.data;
    },
    createTour: async (data) => {
        const res = await axiosClient.post('/admin/tours', data);
        return res.data;
    },
    updateTour: async (maTour, data) => {
        const res = await axiosClient.put(`/admin/tours/${maTour}`, data);
        return res.data;
    },
    deleteTour: async (maTour) => {
        const res = await axiosClient.delete(`/admin/tours/${maTour}`);
        return res.data;
    },
    getLoaiTours: async () => {
        const res = await axiosClient.get('/loai-tour');
        return res.data;
    },

    // Lịch trình
    getLichTrinhs: async (maTour) => {
        const res = await axiosClient.get(`/admin/tours/${maTour}/lich-trinh`);
        return res.data;
    },
    createLichTrinh: async (maTour, data) => {
        const res = await axiosClient.post(`/admin/tours/${maTour}/lich-trinh`, data);
        return res.data;
    },
    updateLichTrinh: async (maLichTrinh, data) => {
        const res = await axiosClient.put(`/admin/lich-trinh/${maLichTrinh}`, data);
        return res.data;
    },
    deleteLichTrinh: async (maLichTrinh) => {
        const res = await axiosClient.delete(`/admin/lich-trinh/${maLichTrinh}`);
        return res.data;
    },

    // Lịch khởi hành & Khách sạn
    getLichKhoiHanhs: async (maTour) => {
        const res = await axiosClient.get(`/admin/lich-khoi-hanh/tour/${maTour}`);
        return res.data;
    },
    createLichKhoiHanh: async (data) => {
        const res = await axiosClient.post('/admin/lich-khoi-hanh', data);
        return res.data;
    },
    updateLichKhoiHanh: async (maLichKH, data) => {
        const res = await axiosClient.put(`/admin/lich-khoi-hanh/${maLichKH}`, data);
        return res.data;
    },
    deleteLichKhoiHanh: async (maLichKH) => {
        const res = await axiosClient.delete(`/admin/lich-khoi-hanh/${maLichKH}`);
        return res.data;
    },
    getKhachSans: async () => {
        const res = await axiosClient.get('/khach-san');
        return res.data;
    },

    // Upload & xóa ảnh
    uploadImage: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await axiosClient.post('/admin/upload/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
    deleteUploadedImage: async (url) => {
        const res = await axiosClient.delete('/admin/upload/image', {
            params: { url },
        });
        return res.data;
    },
};
