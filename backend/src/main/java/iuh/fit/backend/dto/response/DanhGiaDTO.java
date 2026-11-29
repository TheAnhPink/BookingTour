package iuh.fit.backend.dto.response;

import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DanhGiaDTO {
    private Long maDanhGia;
    private String tenNguoiDung;
    private String tenTour;
    private Integer soSao;
    private String binhLuan;
    private LocalDate ngayTao;
}