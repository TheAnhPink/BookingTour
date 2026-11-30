package iuh.fit.backend.dto.request;

import lombok.Data;

@Data
public class HanhKhachRequest {
    private String hoTen;
    private String loaiHanhKhach;
    private String ngaySinh;
    private String gioiTinh;
    private String cccdHoChieu;
}
