package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminTourRequest {

    @NotBlank(message = "Tên tour không được để trống")
    @Size(min = 5, max = 200, message = "Tên tour phải từ 5 đến 200 ký tự")
    private String tenTour;

    @NotBlank(message = "Điểm đến không được để trống")
    @Size(max = 100, message = "Điểm đến tối đa 100 ký tự")
    private String diemDen;

    @Size(max = 4000, message = "Mô tả tối đa 4000 ký tự")
    private String moTa;

    @NotBlank(message = "Thời lượng không được để trống")
    @Size(max = 50, message = "Thời lượng tối đa 50 ký tự")
    private String thoiLuong;

    @NotBlank(message = "Phương tiện không được để trống")
    @Size(max = 100, message = "Phương tiện tối đa 100 ký tự")
    private String phuongTien;

    @Size(max = 100, message = "Tiêu chuẩn lưu trú tối đa 100 ký tự")
    private String tieuChuanLuuTru;

    @NotNull(message = "Giá người lớn không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Giá người lớn phải lớn hơn 0")
    private BigDecimal giaNguoiLon;

    @NotNull(message = "Giá trẻ em không được để trống")
    @DecimalMin(value = "0.0", message = "Giá trẻ em phải >= 0")
    private BigDecimal giaTreEm;

    @NotNull(message = "Giá em bé không được để trống")
    @DecimalMin(value = "0.0", message = "Giá em bé phải >= 0")
    private BigDecimal giaEmBe;

    @Size(max = 100, message = "Phong cách tối đa 100 ký tự")
    private String phongCach;

    @NotNull(message = "Mức độ vận động không được để trống")
    @Min(value = 1, message = "Mức độ vận động từ 1 đến 5")
    @Max(value = 5, message = "Mức độ vận động từ 1 đến 5")
    private Integer mucDoVanDong;

    @NotBlank(message = "Hình ảnh chính không được để trống")
    @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
    // Lưu ý: nếu bạn dùng link ảnh có đuôi .jpg/.png/.webp hoặc URL dạng http(s)://...
    // có thể giữ regex đuôi ảnh hoặc mở rộng cho URL online:
    @Pattern(
            regexp = "(?i)^(https?://.+|.+\\.(jpg|jpeg|png|webp|gif))$",
            message = "Định dạng ảnh không hợp lệ (cần URL http/https hoặc file .jpg, .png, .webp, .gif)"
    )
    private String hinhAnhChinh;

    @NotBlank(message = "Trạng thái không được để trống")
    private String trangThai; // "HOAT_DONG" hoặc "TAM_NGUNG"

    @NotNull(message = "Loại tour không được để trống")
    private Long maLoaiTour;
}