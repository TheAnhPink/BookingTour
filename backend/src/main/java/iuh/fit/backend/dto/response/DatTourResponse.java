package iuh.fit.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class DatTourResponse {
    private Long maDonHang;
    private BigDecimal tongTien;
    private BigDecimal tienGiam;
    private BigDecimal thanhTien;
    private String trangThai;
    private String thongBao;
}