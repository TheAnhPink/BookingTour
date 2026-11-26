package iuh.fit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class DangNhapRequest {

    @NotBlank(message = "Email hoặc số điện thoại không được để trống")
    private String dinhDanh;

    @NotBlank(message = "Mật khẩu không được để trống")
    private String matKhau;
}