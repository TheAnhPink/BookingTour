package iuh.fit.backend.dto.response.admin;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class AdminPromotionResponse {
    private Long maKhuyenMai;
    private String tenChuongTrinh;
    private String moTa;
    private String loaiGiamGia;
    private String tenLoaiGiamGia;
    private BigDecimal giaTriGiam;
    private BigDecimal giamToiDa;
    private LocalDateTime ngayBatDau;
    private LocalDateTime ngayKetThuc;
    private Integer soLuongToiDa;
    private Integer soLuongDaDung;
    private Boolean trangThai;
    private boolean dangHieuLuc;
    private long soDonHangDaDung;
}
