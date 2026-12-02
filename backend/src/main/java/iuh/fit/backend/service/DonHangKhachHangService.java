package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.DanhGiaDonHangRequest;
import iuh.fit.backend.dto.request.DoiLichDonHangRequest;
import iuh.fit.backend.dto.request.HuyDonKhachHangRequest;
import iuh.fit.backend.dto.response.ChiTietDonHangKhachResponse;
import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.TomTatDonHangKhachResponse;

import java.util.List;

public interface DonHangKhachHangService {
    List<TomTatDonHangKhachResponse> layDanhSachDonCuaToi(Long maNguoiDung, String trangThai);
    ChiTietDonHangKhachResponse layChiTietDonCuaToi(Long maNguoiDung, Long maDonHang);
    ChiTietDonHangKhachResponse huyDonCuaToi(Long maNguoiDung, Long maDonHang, HuyDonKhachHangRequest yeuCau);
    ChiTietDonHangKhachResponse doiLichDonHang(Long maNguoiDung, Long maDonHang, DoiLichDonHangRequest yeuCau);
    DanhGiaDTO guiDanhGiaDonHang(Long maNguoiDung, Long maDonHang, DanhGiaDonHangRequest yeuCau);
    DanhGiaDTO capNhatDanhGiaDonHang(Long maNguoiDung, Long maDonHang, DanhGiaDonHangRequest yeuCau);
}
