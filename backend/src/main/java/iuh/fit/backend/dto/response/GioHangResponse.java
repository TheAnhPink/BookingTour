package iuh.fit.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GioHangResponse {
    private Long maLichKhoiHanh;
    private Long maTour;
    private String tenTour;
    private String hinhAnh;
    private LocalDateTime ngayKhoiHanh;

    private BigDecimal giaNguoiLon;
    private BigDecimal giaTreEm;
    private BigDecimal giaEmBe;

    private Integer soLuongNguoiLon;
    private Integer soLuongTreEm;
    private Integer soLuongEmBe;

    private BigDecimal tongTien; // Tính sẵn: (NL * giá NL) + (TE * giá TE) + (EB * giá EB)
}