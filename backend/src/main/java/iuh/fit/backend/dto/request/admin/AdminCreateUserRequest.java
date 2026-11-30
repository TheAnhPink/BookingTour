package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;
import java.time.Period;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminCreateUserRequest {

    @NotBlank(message = "Họ tên không được để trống")
    @Size(min = 2, max = 100, message = "Họ tên phải từ 2 đến 100 ký tự")
    @Pattern(regexp = "^[\\p{L}\\s]+$", message = "Họ tên chỉ được chứa chữ và khoảng trắng")
    private String hoTen;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    private String email;

    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(min = 8, max = 100, message = "Mật khẩu phải từ 8 đến 100 ký tự")
    private String matKhau;

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^0[0-9]{9}$", message = "Số điện thoại phải gồm 10 số và bắt đầu bằng 0")
    private String soDienThoai;

    @NotNull(message = "Ngày sinh không được để trống")
    @Past(message = "Ngày sinh phải trong quá khứ")
    private LocalDate ngaySinh;

    @NotBlank(message = "CCCD/Hộ chiếu không được để trống")
    @Pattern(
            regexp = "^[0-9]{12}$|^[A-Z][0-9]{7,8}$",
            message = "CCCD phải gồm 12 chữ số hoặc Hộ chiếu (1 chữ in hoa + 7-8 số)"
    )
    private String cccdHoChieu;

    @NotBlank(message = "Vai trò không được để trống")
    private String vaiTro; // KHACH_HANG hoặc QUAN_TRI_VIEN

    @AssertTrue(message = "Người dùng phải từ đủ 18 tuổi trở lên")
    public boolean isDu18Tuoi() {
        if (ngaySinh == null) return true;
        return Period.between(ngaySinh, LocalDate.now()).getYears() >= 18;
    }
}
