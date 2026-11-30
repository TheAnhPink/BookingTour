package iuh.fit.backend.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class DatTourRequest {
    private Long maLichKH;
    private List<HanhKhachRequest> danhSachHanhKhach;
    private Long maKhuyenMai;
    private String ghiChu;
    private String phuongThucThanhToan;
}
