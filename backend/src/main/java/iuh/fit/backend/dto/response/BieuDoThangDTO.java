package iuh.fit.backend.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BieuDoThangDTO {
    private String nhan;
    private BigDecimal doanhThu;
    private Long soDon;
}
