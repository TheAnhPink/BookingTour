package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminCancelOrderRequest {

    @Size(max = 1000, message = "Lý do hủy đơn không được vượt quá 1000 ký tự")
    private String lyDoHuy;

    private Boolean mienPhiPhat = false;

    @Size(max = 100, message = "Tên ngân hàng không được vượt quá 100 ký tự")
    private String nganHangHoanTien;

    @Size(max = 100, message = "Tên chủ tài khoản không được vượt quá 100 ký tự")
    private String tenChuTaiKhoan;

    @Pattern(regexp = "^$|^[0-9]{6,20}$", message = "Số tài khoản phải gồm 6 đến 20 chữ số")
    private String soTaiKhoanHoanTien;
}
