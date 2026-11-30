package iuh.fit.backend.dto.response.admin;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class AdminDashboardResponse {
    private int namThongKe;
    private List<Integer> cacNamCoDuLieu;

    // Chi so tong quan
    private BigDecimal tongDoanhThu;
    private BigDecimal doanhThuNam;
    private BigDecimal doanhThuThangNay;

    private long tongDonHang;
    private long soDonDaXacNhan;
    private long soDonChoXuLy;
    private long soDonDaHuy;
    private long soDonChoHoanTien;
    private BigDecimal tongTienChoHoan;

    private long tongSoTour;
    private long soTourHoatDong;
    private long soLichKhoiHanhSapToi;

    private long tongKhachHang;
    private long khachHangMoiThangNay;
    private long soKhuyenMaiDangChay;

    private List<MonthlyRevenueItem> doanhThuTheoThang;
    private List<TopTourItem> topTours;
    private List<RecentOrderItem> donHangGanDay;

    @Getter
    @Setter
    @Builder
    public static class MonthlyRevenueItem {
        private int thang;
        private BigDecimal doanhThu;
        private long soDonHang;
    }

    @Getter
    @Setter
    @Builder
    public static class TopTourItem {
        private Long maTour;
        private String tenTour;
        private String diemDen;
        private long soDonHang;
        private long tongSoKhach;
        private BigDecimal doanhThu;
    }

    @Getter
    @Setter
    @Builder
    public static class RecentOrderItem {
        private Long maDonHang;
        private String tenKhachHang;
        private String tenTour;
        private LocalDateTime ngayDat;
        private BigDecimal thanhTien;
        private String trangThai;
        private String tenTrangThai;
    }
}
