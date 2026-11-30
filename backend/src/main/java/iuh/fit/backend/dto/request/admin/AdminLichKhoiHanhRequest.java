package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminLichKhoiHanhRequest {

    @NotNull(message = "Tour không được để trống")
    private Long maTour;

    @NotNull(message = "Khách sạn không được để trống")
    private Long maKhachSan;

    @NotNull(message = "Ngày khởi hành không được để trống")
    private LocalDateTime ngayKhoiHanh;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDateTime ngayKetThuc;

    @NotNull(message = "Số chỗ tối đa không được để trống")
    @Min(value = 1, message = "Số chỗ tối đa phải lớn hơn 0")
    private Integer soChoToiDa;

    @NotNull(message = "Số chỗ còn lại không được để trống")
    @Min(value = 0, message = "Số chỗ còn lại không được âm")
    private Integer soChoConLai;

    @NotBlank(message = "Trạng thái không được để trống")
    private String trangThai;

    @AssertTrue(message = "Ngày kết thúc phải sau ngày khởi hành")
    public boolean isNgayKetThucHopLe() {
        if (ngayKhoiHanh == null || ngayKetThuc == null) return true;
        return ngayKetThuc.isAfter(ngayKhoiHanh);
    }

    @AssertTrue(message = "Số chỗ còn lại không được vượt quá số chỗ tối đa")
    public boolean isSoChoHopLe() {
        if (soChoToiDa == null || soChoConLai == null) return true;
        return soChoConLai >= 0 && soChoConLai <= soChoToiDa;
    }
}
