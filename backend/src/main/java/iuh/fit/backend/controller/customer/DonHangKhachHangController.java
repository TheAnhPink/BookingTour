package iuh.fit.backend.controller.customer;

import iuh.fit.backend.dto.request.DanhGiaDonHangRequest;
import iuh.fit.backend.dto.request.DoiLichDonHangRequest;
import iuh.fit.backend.dto.request.HuyDonKhachHangRequest;
import iuh.fit.backend.dto.response.ChiTietDonHangKhachResponse;
import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.TomTatDonHangKhachResponse;
import iuh.fit.backend.security.SecurityUtils;
import iuh.fit.backend.service.DonHangKhachHangService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/don-hang")
@RequiredArgsConstructor
public class DonHangKhachHangController {

    private final DonHangKhachHangService donHangKhachHangService;

    @GetMapping
    public ResponseEntity<List<TomTatDonHangKhachResponse>> layDanhSachDon(
            @RequestParam(required = false) String trangThai
    ) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.layDanhSachDonCuaToi(maNguoiDung, trangThai));
    }

    @GetMapping("/{maDonHang}")
    public ResponseEntity<ChiTietDonHangKhachResponse> layChiTietDon(@PathVariable Long maDonHang) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.layChiTietDonCuaToi(maNguoiDung, maDonHang));
    }

    @PostMapping("/{maDonHang}/huy")
    public ResponseEntity<ChiTietDonHangKhachResponse> huyDon(
            @PathVariable Long maDonHang,
            @RequestBody(required = false) HuyDonKhachHangRequest yeuCau
    ) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.huyDonCuaToi(maNguoiDung, maDonHang, yeuCau));
    }

    @PostMapping("/{maDonHang}/doi-lich")
    public ResponseEntity<ChiTietDonHangKhachResponse> doiLich(
            @PathVariable Long maDonHang,
            @RequestBody DoiLichDonHangRequest yeuCau
    ) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.doiLichDonHang(maNguoiDung, maDonHang, yeuCau));
    }

    @PostMapping("/{maDonHang}/danh-gia")
    public ResponseEntity<DanhGiaDTO> guiDanhGia(
            @PathVariable Long maDonHang,
            @RequestBody DanhGiaDonHangRequest yeuCau
    ) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.guiDanhGiaDonHang(maNguoiDung, maDonHang, yeuCau));
    }

    @PutMapping("/{maDonHang}/danh-gia")
    public ResponseEntity<DanhGiaDTO> capNhatDanhGia(
            @PathVariable Long maDonHang,
            @RequestBody DanhGiaDonHangRequest yeuCau
    ) {
        Long maNguoiDung = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(donHangKhachHangService.capNhatDanhGiaDonHang(maNguoiDung, maDonHang, yeuCau));
    }
}
