package iuh.fit.backend.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class DoiLichDonHangRequest {
    private Long maLichKhoiHanhMoi;
    private String phuongThucThanhToan;
    private String ghiChu;
    private List<HanhKhachCapNhat> danhSachHanhKhach;

    @Data
    public static class HanhKhachCapNhat {
        private Long maHanhKhach;
        private String hoTen;
        private String ngaySinh;
        private String gioiTinh;
        private String cccdHoChieu;
    }
}
