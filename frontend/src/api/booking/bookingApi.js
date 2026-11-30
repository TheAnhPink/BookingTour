import axiosClient from '../axiosClient';

export const bookingApi = {
    datTour(payload) {
        return axiosClient.post('/public/dat-tour', payload);
    },

    khoiTaoThanhToan(maDonHang, phuongThuc = 'VIETQR') {
        return axiosClient.get(`/public/thanh-toan/khoi-tao/${maDonHang}`, {
            params: { phuongThuc }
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