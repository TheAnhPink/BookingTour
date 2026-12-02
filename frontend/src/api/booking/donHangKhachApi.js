import axiosClient from '../axiosClient';

export const donHangKhachApi = {
    async layDanhSachDonCuaToi(trangThai = '') {
        const params = trangThai && trangThai !== 'ALL' ? { trangThai } : undefined;
        const res = await axiosClient.get('/customer/don-hang', { params });
        return res.data;
    },
    async layChiTietDonCuaToi(maDonHang) {
        const res = await axiosClient.get(`/customer/don-hang/${maDonHang}`);
        return res.data;
    },
    async huyDonCuaToi(maDonHang, duLieu) {
        const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/huy`, duLieu);
        return res.data;
    },
    async doiLichKhoiHanh(maDonHang, duLieu) {
        const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/doi-lich`, duLieu);
        return res.data;
    },
    async guiDanhGiaDonHang(maDonHang, duLieu) {
        const res = await axiosClient.post(`/customer/don-hang/${maDonHang}/danh-gia`, duLieu);
        return res.data;
    },
    async capNhatDanhGiaDonHang(maDonHang, duLieu) {
        const res = await axiosClient.put(`/customer/don-hang/${maDonHang}/danh-gia`, duLieu);
        return res.data;
    },
};
