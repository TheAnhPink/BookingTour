package iuh.fit.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.Period;

@Getter
@Setter
public class CapNhatHoSoRequest {

    @NotBlank(message = "Họ tên không được để trống")
    @Size(min = 2, max = 100, message = "Họ tên từ 2 đến 100 ký tự")
    @Pattern(regexp = "^[\\p{L}\\s]+$", message = "Họ tên chỉ chứa chữ và khoảng trắng")
    private String hoTen;

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^(0[35789])[0-9]{8}$", message = "Số điện thoại không đúng định dạng VN")
    private String soDienThoai;

    @NotNull(message = "Ngày sinh không được để trống")
    @Past(message = "Ngày sinh phải trong quá khứ")
    private LocalDate ngaySinh;

    @NotBlank(message = "CCCD/Hộ chiếu không được để trống")
    @Size(min = 8, max = 15, message = "CCCD/Hộ chiếu từ 8 đến 15 ký tự")
    @Pattern(regexp = "^([0-9]{12}|[A-Z][0-9]{7,8})$", message = "CCCD gồm 12 số hoặc Hộ chiếu gồm 1 chữ in hoa + 7-8 số")
    private String cccdHoChieu;

    @AssertTrue(message = "Người dùng phải từ 18 tuổi trở lên")
    public boolean isDu18Tuoi() {
        if (ngaySinh == null) return true;
        return Period.between(ngaySinh, LocalDate.now()).getYears() >= 18;
    }
}
