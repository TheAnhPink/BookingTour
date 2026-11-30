package iuh.fit.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminThongKeDTO {
    private BigDecimal doanhThu;
    private Long tongDonHang;
    private Long donChoXacNhan;
    private Long donDaThanhToan;
    private Long donDaHuy;
    private Long tongTour;
    private Long tourDangMoBan;
    private List<BieuDoThangDTO> bieuDoThang;


}