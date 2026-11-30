package iuh.fit.backend.dto.response.admin;

import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminTourRespone {
    private Long maTour;
    private String tenTour;
    private String diemDen;
    private String moTa;
    private String thoiLuong;
    private String phuongTien;
    private String tieuChuanLuuTru;

    private BigDecimal giaNguoiLon;
    private BigDecimal giaTreEm;
    private BigDecimal giaEmBe;

    private String phongCach;
    private Integer mucDoVanDong;
    private String hinhAnhChinh;

    // Trả về cả mã enum ("HOAT_DONG" / "TAM_NGUNG") để bind vào <select>
    // và tên hiển thị ("Hoạt động" / "Tạm ngưng") để hiển thị lên bảng
    private String trangThai;
    private String tenTrangThai;

    // Thông tin loại tour
    private Long maLoaiTour;
    private String tenLoaiTour;
}