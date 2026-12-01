package iuh.fit.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ChiTietDonHangKhachResponse {
    private Long maDonHang;
    private LocalDateTime ngayDat;
    private BigDecimal tongTien;
    private BigDecimal tienGiam;
    private BigDecimal thanhTien;
    private String trangThai;
    private String tenTrangThai;
    private String ghiChu;

    private String hoTenKhach;
    private String emailKhach;
    private String soDienThoaiKhach;

    private Long maTour;
    private String tenTour;
    private String diemDen;
    private String hinhAnhTour;
    private Long maLichKhoiHanh;
    private LocalDateTime ngayKhoiHanh;
    private LocalDateTime ngayKetThuc;
    private String tenKhachSan;
    private int soLuongNguoiLon;
    private int soLuongTreEm;
    private int soLuongEmBe;
    private int tongSoKhach;

    private String tenKhuyenMai;

    private LocalDateTime ngayHuy;
    private String lyDoHuy;
    private BigDecimal tienPhatHuy;
    private BigDecimal soTienHoan;
    private String nganHangHoanTien;
    private String tenChuTaiKhoan;
    private String soTaiKhoanHoanTien;
    private Boolean daHoanTien;

    private boolean coTheHuy;
    private boolean coTheDoiLich;
    private BigDecimal phiHuyDuKien;
    private BigDecimal soTienHoanDuKien;
    private BigDecimal phiDoiLich;

    private List<ThongTinHanhKhach> danhSachHanhKhach;
    private List<ThongTinThanhToan> danhSachThanhToan;
    private List<LichThayThe> lichKhoiHanhThayThe;

    @Data
    @Builder
    public static class ThongTinHanhKhach {
        private Long maHanhKhach;
        private String hoTen;
        private String loaiHanhKhach;
        private String ngaySinh;
        private String gioiTinh;
        private String cccdHoChieu;
    }

    @Data
    @Builder
    public static class ThongTinThanhToan {
        private Long maThanhToan;
        private String maGiaoDich;
        private String phuongThuc;
        private BigDecimal soTien;
        private String trangThai;
        private LocalDateTime thoiGian;
    }

    @Data
    @Builder
    public static class LichThayThe {
        private Long maLichKhoiHanh;
        private LocalDateTime ngayKhoiHanh;
        private LocalDateTime ngayKetThuc;
        private Integer soChoConLai;
        private String tenKhachSan;
    }
}
