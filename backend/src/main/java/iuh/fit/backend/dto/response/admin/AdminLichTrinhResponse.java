package iuh.fit.backend.dto.response.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminLichTrinhResponse {
    private Long maLichTrinh;
    private Long maTour;
    private Integer ngayThu;
    private String tieuDe;
    private String noiDung;
}
