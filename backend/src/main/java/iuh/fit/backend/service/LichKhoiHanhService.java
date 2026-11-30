package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminLichKhoiHanhRequest;
import iuh.fit.backend.dto.response.LichKhoiHanhDTO;
import iuh.fit.backend.dto.response.admin.AdminLichKhoiHanhResponse;
import iuh.fit.backend.entity.LichKhoiHanh;

import java.util.List;

public interface LichKhoiHanhService {
    List<LichKhoiHanhDTO> getLichKhoiHanhVaKhachSanTheoTour(Long maTour);
    LichKhoiHanh themVaCapNhatLichKhoiHanhVaKhachSanChoTour(LichKhoiHanh lichKhoiHanhMoi);
    boolean xoaLichKhoiHanh(Long maLichKH);

    List<AdminLichKhoiHanhResponse> getAdminByMaTour(Long maTour);
    AdminLichKhoiHanhResponse saveAdmin(AdminLichKhoiHanhRequest req, Long maLichKhoiHanh);
}
