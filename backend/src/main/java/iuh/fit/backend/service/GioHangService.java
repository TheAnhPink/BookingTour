package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.GioHangResponse;
import jakarta.servlet.http.HttpSession;

import java.util.List;

public interface GioHangService {
    List<GioHangResponse> getGioHang(HttpSession session);
    List<GioHangResponse> themGioHang(Long maTour, int soLuong, HttpSession session);
    List<GioHangResponse> capNhatSoLuong(Long maTour, int soLuong, HttpSession session);
    List<GioHangResponse> xoaTour(Long maTour, HttpSession session);
    void xoaGioHang(HttpSession session);
}
