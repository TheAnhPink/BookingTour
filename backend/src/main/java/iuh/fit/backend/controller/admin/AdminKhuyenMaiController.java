package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminPromotionRequest;
import iuh.fit.backend.dto.response.admin.AdminPromotionResponse;
import iuh.fit.backend.service.AdminPromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/khuyen-mai")
@RequiredArgsConstructor
public class AdminKhuyenMaiController {

    private final AdminPromotionService adminPromotionService;

    // Lấy danh sách, tìm kiếm và lọc khuyến mãi
    @GetMapping
    public ResponseEntity<Page<AdminPromotionResponse>> getDanhSachKhuyenMai(
            @RequestParam(required = false) String tuKhoa,
            @RequestParam(required = false) String loaiGiamGia,
            @RequestParam(required = false) Boolean trangThai,
            @RequestParam(defaultValue = "0") int trang,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(adminPromotionService.getPromotions(tuKhoa, loaiGiamGia, trangThai, trang, size));
    }

    // Xem chi tiết khuyến mãi
    @GetMapping("/{maKhuyenMai}")
    public ResponseEntity<AdminPromotionResponse> getChiTietKhuyenMai(@PathVariable Long maKhuyenMai) {
        return ResponseEntity.ok(adminPromotionService.getPromotionById(maKhuyenMai));
    }

    // Thêm khuyến mãi mới
    @PostMapping
    public ResponseEntity<AdminPromotionResponse> themKhuyenMai(@Valid @RequestBody AdminPromotionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminPromotionService.createPromotion(req));
    }

    // Cập nhật thông tin khuyến mãi
    @PutMapping("/{maKhuyenMai}")
    public ResponseEntity<AdminPromotionResponse> capNhatKhuyenMai(
            @PathVariable Long maKhuyenMai,
            @Valid @RequestBody AdminPromotionRequest req
    ) {
        return ResponseEntity.ok(adminPromotionService.updatePromotion(maKhuyenMai, req));
    }

    // Bật hoặc tắt trạng thái áp dụng khuyến mãi
    @PutMapping("/{maKhuyenMai}/trang-thai")
    public ResponseEntity<AdminPromotionResponse> doiTrangThaiKhuyenMai(@PathVariable Long maKhuyenMai) {
        return ResponseEntity.ok(adminPromotionService.toggleStatus(maKhuyenMai));
    }

    // Xóa khuyến mãi chưa phát sinh đơn hàng
    @DeleteMapping("/{maKhuyenMai}")
    public ResponseEntity<String> xoaKhuyenMai(@PathVariable Long maKhuyenMai) {
        adminPromotionService.deletePromotion(maKhuyenMai);
        return ResponseEntity.ok("Đã xóa khuyến mãi thành công");
    }
}
