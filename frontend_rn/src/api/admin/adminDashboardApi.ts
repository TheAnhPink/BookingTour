import axiosClient from '../axiosClient';
import { adminOrderApi } from './adminOrderApi';
import { adminTourApi } from './adminTourApi';
import { adminUserApi } from './adminUserApi';
import { adminPromotionApi } from './adminPromotionApi';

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
  // Co danh dau khi /admin/dashboard qua tai va dang hien thi so lieu rut gon tu cac API phan trang
  laDuLieuRutGon?: boolean;
  lyDoRutGon?: string;
}

async function getQuickDashboard(nam: number, lyDo: string): Promise<AdminDashboardData> {
  const [
    recentOrdersRes,
    confirmedRes,
    pendingRes,
    cancelledRes,
    refundRes,
    allToursRes,
    activeToursRes,
    customersRes,
    promosRes,
  ] = await Promise.all([
    adminOrderApi.getOrders({ trang: 0, size: 6 }),
    adminOrderApi.getOrders({ trangThai: 'DA_XAC_NHAN', trang: 0, size: 1 }),
    adminOrderApi.getOrders({ trangThai: 'CHO_XU_LY', trang: 0, size: 1 }),
    adminOrderApi.getOrders({ trangThai: 'DA_HUY', trang: 0, size: 1 }),
    adminOrderApi.getOrders({ daHoanTien: 'false', trang: 0, size: 1 }),
    adminTourApi.getTours({ trang: 0, size: 1 }),
    adminTourApi.getTours({ trangThai: 'HOAT_DONG', trang: 0, size: 1 }),
    adminUserApi.getUsers({ vaiTro: 'KHACH_HANG', trang: 0, size: 1 }),
    adminPromotionApi.getPromotions({ trangThai: 'true', trang: 0, size: 1 }),
  ]);

  const recentList = Array.isArray(recentOrdersRes?.content) ? recentOrdersRes.content : [];
  const donHangGanDay: RecentOrderItem[] = recentList.map((o: any) => ({
    maDonHang: o.maDonHang,
    tenKhachHang: o.tenKhachHang || '—',
    tenTour: o.tenTour || 'Chưa xác định',
    ngayDat: o.ngayDat || '',
    thanhTien: Number(o.thanhTien || 0),
    trangThai: o.trangThai || '',
    tenTrangThai: o.tenTrangThai || '',
  }));

  const doanhThuTheoThang: MonthlyRevenueItem[] = Array.from({ length: 12 }, (_, idx) => ({
    thang: idx + 1,
    doanhThu: 0,
    soDonHang: 0,
  }));

  return {
    namThongKe: nam,
    cacNamCoDuLieu: [nam],
    tongDoanhThu: 0,
    doanhThuNam: 0,
    doanhThuThangNay: 0,
    tongDonHang: Number(recentOrdersRes?.totalElements || 0),
    soDonDaXacNhan: Number(confirmedRes?.totalElements || 0),
    soDonChoXuLy: Number(pendingRes?.totalElements || 0),
    soDonDaHuy: Number(cancelledRes?.totalElements || 0),
    soDonChoHoanTien: Number(refundRes?.totalElements || 0),
    tongTienChoHoan: 0,
    tongSoTour: Number(allToursRes?.totalElements || 0),
    soTourHoatDong: Number(activeToursRes?.totalElements || 0),
    soLichKhoiHanhSapToi: 0,
    tongKhachHang: Number(customersRes?.totalElements || 0),
    khachHangMoiThangNay: 0,
    soKhuyenMaiDangChay: Number(promosRes?.totalElements || 0),
    doanhThuTheoThang,
    topTours: [],
    donHangGanDay,
    laDuLieuRutGon: true,
    lyDoRutGon: lyDo,
  };
}

export const adminDashboardApi = {
  getDashboard: async (nam?: number): Promise<AdminDashboardData> => {
    const targetYear = nam || new Date().getFullYear();
    const params: Record<string, any> = {};
    if (nam) params.nam = nam;

    try {
      const res = await axiosClient.get('/admin/dashboard', { params, timeout: 12000 });
      return res.data;
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        throw err;
      }
      const lyDo = status
        ? `Server trả mã ${status} cho /admin/dashboard`
        : 'API /admin/dashboard trên server phản hồi quá 12 giây';
      return getQuickDashboard(targetYear, lyDo);
    }
  },
};
