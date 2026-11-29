package iuh.fit.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GioHangRequest {
    @NotNull(message = "Mã lịch khởi hành không được để trống")
    private Long maLichKhoiHanh;

    @NotNull(message = "Số lượng người lớn không được để trống")
    @Min(value = 0, message = "Số lượng người lớn không được âm")
    private Integer soLuongNguoiLon;

    @NotNull(message = "Số lượng trẻ em không được để trống")
    @Min(value = 0, message = "Số lượng trẻ em không được âm")
    private Integer soLuongTreEm;

    @NotNull(message = "Số lượng em bé không được để trống")
    @Min(value = 0, message = "Số lượng em bé không được âm")
    private Integer soLuongEmBe;
}