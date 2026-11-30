package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class AdminPromotionRequest {

    @NotBlank(message = "Tên chương trình không được để trống")
    @Size(min = 5, max = 150, message = "Tên chương trình từ 5 đến 150 ký tự")
    private String tenChuongTrinh;

    @Size(max = 1000, message = "Mô tả tối đa 1000 ký tự")
    private String moTa;

    @NotBlank(message = "Loại giảm giá không được để trống")
    private String loaiGiamGia;

    @NotNull(message = "Giá trị giảm không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Giá trị giảm phải lớn hơn 0")
    private BigDecimal giaTriGiam;

    @DecimalMin(value = "0.0", message = "Giảm tối đa phải lớn hơn hoặc bằng 0")
    private BigDecimal giamToiDa;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDateTime ngayBatDau;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDateTime ngayKetThuc;

    @NotNull(message = "Số lượng tối đa không được để trống")
    @Min(value = 1, message = "Số lượng tối đa phải lớn hơn 0")
    private Integer soLuongToiDa;

    private Boolean trangThai = true;

    @AssertTrue(message = "Ngày kết thúc phải sau ngày bắt đầu")
    public boolean isNgayKetThucHopLe() {
        if (ngayBatDau == null || ngayKetThuc == null) return true;
        return ngayKetThuc.isAfter(ngayBatDau);
    }

    @AssertTrue(message = "Giá trị giảm theo phần trăm không được vượt quá 100")
    public boolean isGiaTriGiamHopLe() {
        if ("PHAN_TRAM".equalsIgnoreCase(loaiGiamGia) && giaTriGiam != null) {
            return giaTriGiam.compareTo(new BigDecimal("100")) <= 0;
        }
        return true;
    }
}
