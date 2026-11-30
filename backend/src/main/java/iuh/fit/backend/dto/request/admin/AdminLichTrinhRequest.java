package iuh.fit.backend.dto.request.admin;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminLichTrinhRequest {

    @NotNull(message = "Ngày thứ không được để trống")
    @Min(value = 1, message = "Ngày thứ phải lớn hơn 0")
    private Integer ngayThu;

    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(min = 5, max = 255, message = "Tiêu đề từ 5 đến 255 ký tự")
    private String tieuDe;

    @NotBlank(message = "Nội dung không được để trống")
    @Size(max = 4000, message = "Nội dung tối đa 4000 ký tự")
    private String noiDung;
}
