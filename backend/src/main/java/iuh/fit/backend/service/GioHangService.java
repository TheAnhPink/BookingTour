package iuh.fit.backend.service;

import iuh.fit.backend.entity.GioHangItem;
import jakarta.servlet.http.HttpSession;

import java.util.List;

public interface GioHangService {
    List<GioHangItem> getGioHang(HttpSession session);
    List<GioHangItem> themGioHang(Long maTour, int soLuong, HttpSession session);
    List<GioHangItem> capNhatSoLuong(Long maTour, int soLuong, HttpSession session);
    List<GioHangItem> xoaTour(Long maTour, HttpSession session);
    void xoaGioHang(HttpSession session);
}
