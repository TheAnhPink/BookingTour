package iuh.fit.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class TomTatDonHangKhachResponse {
    private Long maDonHang;
    private LocalDateTime ngayDat;
    private BigDecimal tongTien;
    private BigDecimal tienGiam;
    private BigDecimal thanhTien;
    private String trangThai;
    private String tenTrangThai;
    private String phuongThucThanhToan;

    private Long maTour;
    private String tenTour;
    private String hinhAnhTour;
    private Long maLichKhoiHanh;
    private LocalDateTime ngayKhoiHanh;
    private LocalDateTime ngayKetThuc;
    private int tongSoKhach;

    private BigDecimal tienPhatHuy;
    private BigDecimal soTienHoan;
    private Boolean daHoanTien;

    private boolean coTheHuy;
    private boolean coTheDoiLich;
    private boolean daHoanThanh;
    private boolean daDanhGia;
    private boolean coTheDanhGia;
    private DanhGiaDTO danhGia;
}
