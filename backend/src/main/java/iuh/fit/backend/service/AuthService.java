package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.CapNhatHoSoRequest;
import iuh.fit.backend.dto.request.DangKyRequest;
import iuh.fit.backend.dto.request.DangNhapRequest;
import iuh.fit.backend.dto.request.DoiMatKhauRequest;
import iuh.fit.backend.dto.response.DangNhapResponse;
import iuh.fit.backend.dto.response.NguoiDungDTO;

public interface AuthService {
    NguoiDungDTO dangKy(DangKyRequest req);
    DangNhapResponse dangNhap(DangNhapRequest req);
    NguoiDungDTO getCurrentUserInfo();
    NguoiDungDTO capNhatHoSo(CapNhatHoSoRequest req);
    void doiMatKhau(DoiMatKhauRequest req);
}