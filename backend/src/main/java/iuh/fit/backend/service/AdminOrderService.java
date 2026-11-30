package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminCancelOrderRequest;
import iuh.fit.backend.dto.response.admin.AdminOrderDetailResponse;
import iuh.fit.backend.dto.response.admin.AdminOrderSummaryResponse;
import org.springframework.data.domain.Page;

public interface AdminOrderService {

    Page<AdminOrderSummaryResponse> getOrders(String tuKhoa, String trangThai, Boolean daHoanTien, int trang, int size);

    AdminOrderDetailResponse getOrderDetail(Long maDonHang);

    AdminOrderDetailResponse cancelOrder(Long maDonHang, AdminCancelOrderRequest req);

    AdminOrderDetailResponse confirmRefund(Long maDonHang);
}
