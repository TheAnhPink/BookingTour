import axiosClient from '../axiosClient';

export interface MonthlyRevenueItem {
  thang: number;
  doanhThu: number;
  soDonHang: number;
}

export interface TopTourItem {
  maTour: number;
  tenTour: string;
  diemDen: string;
  soDonHang: number;
  tongSoKhach: number;
  doanhThu: number;
}

export interface RecentOrderItem {
  maDonHang: number;
  tenKhachHang: string;
  tenTour: string;
  ngayDat: string;
  thanhTien: number;
  trangThai: string;
  tenTrangThai: string;
}

export interface AdminDashboardData {
  namThongKe: number;
  cacNamCoDuLieu: number[];
  tongDoanhThu: number;
  doanhThuNam: number;
  doanhThuThangNay: number;
  tongDonHang: number;
  soDonDaXacNhan: number;
  soDonChoXuLy: number;
  soDonDaHuy: number;
  soDonChoHoanTien: number;
  tongTienChoHoan: number;
  tongSoTour: number;
  soTourHoatDong: number;
  soLichKhoiHanhSapToi: number;
  tongKhachHang: number;
  khachHangMoiThangNay: number;
  soKhuyenMaiDangChay: number;
  doanhThuTheoThang: MonthlyRevenueItem[];
  topTours: TopTourItem[];
  donHangGanDay: RecentOrderItem[];
}

export const adminDashboardApi = {
  getDashboard: async (nam?: number): Promise<AdminDashboardData> => {
    const params: Record<string, any> = {};
    if (nam) params.nam = nam;
    const res = await axiosClient.get('/admin/dashboard', { params });
    return res.data;
  },
};
