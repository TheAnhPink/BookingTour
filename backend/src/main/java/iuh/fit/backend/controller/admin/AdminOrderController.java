package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminCancelOrderRequest;
import iuh.fit.backend.dto.response.admin.AdminOrderDetailResponse;
import iuh.fit.backend.dto.response.admin.AdminOrderSummaryResponse;
import iuh.fit.backend.service.AdminOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/don-hang")
@RequiredArgsConstructor
public class AdminOrderController {

    private final AdminOrderService adminOrderService;

    // Xem danh sách, tìm kiếm,lọc đơn đặt tour
    @GetMapping
    public ResponseEntity<Page<AdminOrderSummaryResponse>> getDanhSachDonHang(
            @RequestParam(required = false) String tuKhoa,
            @RequestParam(required = false) String trangThai,
            @RequestParam(required = false) Boolean daHoanTien,
            @RequestParam(defaultValue = "0") int trang,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(adminOrderService.getOrders(tuKhoa, trangThai, daHoanTien, trang, size));
    }

    // Xem chi tiết đơn đặt tour
    @GetMapping("/{maDonHang}")
    public ResponseEntity<AdminOrderDetailResponse> getChiTietDonHang(@PathVariable Long maDonHang) {
        return ResponseEntity.ok(adminOrderService.getOrderDetail(maDonHang));
    }

    // Hủy đơn đặt tour + tự động tính phí phạt & hoàn trả chỗ trống
    @PutMapping("/{maDonHang}/huy")
    public ResponseEntity<AdminOrderDetailResponse> huyDonHang(
            @PathVariable Long maDonHang,
            @Valid @RequestBody AdminCancelOrderRequest req
    ) {
        return ResponseEntity.ok(adminOrderService.cancelOrder(maDonHang, req));
    }

    // Xác nhận đã hoàn tiền cho đơn hàng đã hủy
    @PutMapping("/{maDonHang}/hoan-tien")
    public ResponseEntity<AdminOrderDetailResponse> xacNhanHoanTien(@PathVariable Long maDonHang) {
        return ResponseEntity.ok(adminOrderService.confirmRefund(maDonHang));
    }
}
