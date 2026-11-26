package iuh.fit.backend.dto.response;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NguoiDungDTO {
    private Long maNguoiDung;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private LocalDate ngaySinh;
    private String cccdHoChieu;
    private String vaiTro;       // "KHACH_HANG" | "QUAN_TRI_VIEN"
    private Boolean trangThai;
    private LocalDate ngayTao;
}