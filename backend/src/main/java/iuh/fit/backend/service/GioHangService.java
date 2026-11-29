package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.GioHangResponse;
import jakarta.servlet.http.HttpSession;

import java.util.List;

public interface GioHangService {
    List<GioHangResponse> getGioHang(HttpSession session);

    List<GioHangResponse> themGioHang(Long maLichKhoiHanh, int soLuongNguoiLon,
                                      int soLuongTreEm, int soLuongEmBe, HttpSession session);

    List<GioHangResponse> capNhatSoLuong(Long maLichKhoiHanh, int soLuongNguoiLon,
                                         int soLuongTreEm, int soLuongEmBe, HttpSession session);

    List<GioHangResponse> xoaTour(Long maLichKhoiHanh, HttpSession session);

    void xoaGioHang(HttpSession session);
}