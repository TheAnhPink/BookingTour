package iuh.fit.backend.dto.response.admin;

import iuh.fit.backend.entity.LoaiHanhKhach;
import iuh.fit.backend.entity.PhuongThucThanhToan;
import iuh.fit.backend.entity.TrangThaiDonHang;
import iuh.fit.backend.entity.TrangThaiThanhToan;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class AdminOrderDetailResponse {
    private Long maDonHang;
    private LocalDateTime ngayDat;
    private BigDecimal tongTien;
    private BigDecimal tienGiam;
    private BigDecimal thanhTien;
    private String trangThai;
    private String tenTrangThai;
    private String ghiChu;
    private String maCodeKhuyenMai;

    // Thông tin khách hàng
    private Long maNguoiDung;
    private String tenKhachHang;
    private String emailKhachHang;
    private String soDienThoaiKhachHang;

    // Thông tin hủy & hoàn tiền
    private LocalDateTime ngayHuy;
    private String lyDoHuy;
    private BigDecimal tienPhatHuy;
    private BigDecimal soTienHoan;
    private String nganHangHoanTien;
    private String tenChuTaiKhoan;
    private String soTaiKhoanHoanTien;
    private boolean daHoanTien;
    private boolean canHoanTien;
    private String qrHoanTienUrl;

    // Dự kiến phí phạt nếu hủy đơn
    private boolean coTheHuy;
    private String lyDoKhongTheHuy;
    private Long soNgayTruocKhoiHanh;
    private Integer phanTramPhatDuKien;
    private BigDecimal duKienPhiPhat;
    private BigDecimal duKienTienHoan;

    private List<ChiTietItem> chiTietDonHangs;
    private List<ThanhToanItem> thanhToans;

    @Getter
    @Setter
    @Builder
    public static class ChiTietItem {
        private Long maChiTiet;
        private Long maTour;
        private String tenTour;
        private String anhTour;
        private Long maLichKhoiHanh;
        private LocalDateTime ngayKhoiHanh;
        private LocalDateTime ngayKetThuc;
        private String tenKhachSan;
        private Integer soLuongNguoiLon;
        private Integer soLuongTreEm;
        private Integer soLuongEmBe;
        private BigDecimal donGiaNguoiLon;
        private BigDecimal donGiaTreEm;
        private BigDecimal donGiaEmBe;
        private BigDecimal thanhTienChiTiet;
        private String ghiChu;
        private List<HanhKhachItem> hanhKhachs;
    }

    @Getter
    @Setter
    @Builder
    public static class HanhKhachItem {
        private Long maHanhKhach;
        private String hoTen;
        private String loaiHanhKhach;
        private LocalDate ngaySinh;
        private String gioiTinh;
        private String cccdHoChieu;
    }

    @Getter
    @Setter
    @Builder
    public static class ThanhToanItem {
        private Long maThanhToan;
        private PhuongThucThanhToan phuongThuc;
        private String maGiaoDich;
        private BigDecimal soTien;
        private TrangThaiThanhToan trangThai;
        private LocalDateTime thoiGian;
    }
}
