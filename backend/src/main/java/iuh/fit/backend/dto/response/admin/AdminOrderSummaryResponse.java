package iuh.fit.backend.dto.response.admin;

import iuh.fit.backend.entity.TrangThaiDonHang;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class AdminOrderSummaryResponse {
    private Long maDonHang;
    private LocalDateTime ngayDat;
    private String tenKhachHang;
    private String emailKhachHang;
    private String soDienThoaiKhachHang;
    private String tenTour;
    private LocalDateTime ngayKhoiHanh;
    private int tongSoKhach;
    private BigDecimal tongTien;
    private BigDecimal tienGiam;
    private BigDecimal thanhTien;
    private String trangThai;
    private String tenTrangThai;
    private BigDecimal tienPhatHuy;
    private BigDecimal soTienHoan;
    private boolean daHoanTien;
    private boolean coTheHuy;
    private boolean canHoanTien;
}
