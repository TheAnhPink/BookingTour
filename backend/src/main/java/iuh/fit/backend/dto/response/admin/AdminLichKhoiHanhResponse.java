package iuh.fit.backend.dto.response.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminLichKhoiHanhResponse {
    private Long maLichKhoiHanh;
    private Long maTour;
    private Long maKhachSan;
    private String tenKhachSan;
    private Integer hangSaoKhachSan;
    private LocalDateTime ngayKhoiHanh;
    private LocalDateTime ngayKetThuc;
    private Integer soChoToiDa;
    private Integer soChoConLai;
    private String trangThai;
    private String tenTrangThai;
}
