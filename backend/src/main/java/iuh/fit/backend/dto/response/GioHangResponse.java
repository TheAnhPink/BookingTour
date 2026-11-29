package iuh.fit.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GioHangResponse {
    private Long maTour;
    private String tenTour;
    private BigDecimal giaTour;
    private String hinhAnh;
    private int soLuong;
}
