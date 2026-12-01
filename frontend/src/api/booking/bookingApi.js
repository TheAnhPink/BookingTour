import axiosClient from '../axiosClient';

export const bookingApi = {
    datTour(payload) {
        return axiosClient.post('/dat-tour', payload);
    },

    khoiTaoThanhToan(maDonHang, phuongThuc = 'VIETQR', returnUrl) {
        const params = { phuongThuc };
        if (returnUrl) params.returnUrl = returnUrl;
        return axiosClient.get(`/public/thanh-toan/khoi-tao/${maDonHang}`, {
            params
        });
    },

    kiemTraTrangThai(maDonHang) {
        return axiosClient.get(`/public/thanh-toan/trang-thai/${maDonHang}`);
    },

    xacThucVnPayReturn(queryString) {
        return axiosClient.get(`/public/thanh-toan/vnpay/return?${queryString}`);
    },

    giaLapVietQrThanhCong(maDonHang) {
        return axiosClient.post(`/public/thanh-toan/vietqr/gia-lap-thanh-cong/${maDonHang}`);
    }
};