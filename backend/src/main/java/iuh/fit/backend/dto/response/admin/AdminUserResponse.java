package iuh.fit.backend.dto.response.admin;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminUserResponse {
    private Long maNguoiDung;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private LocalDate ngaySinh;
    private String cccdHoChieu;
    private String vaiTro;
    private String tenVaiTro;
    private Boolean trangThai;
    private String tenTrangThai;
    private LocalDate ngayTao;
    private long soDonHang;
}
