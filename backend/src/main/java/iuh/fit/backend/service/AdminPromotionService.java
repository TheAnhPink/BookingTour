package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminPromotionRequest;
import iuh.fit.backend.dto.response.admin.AdminPromotionResponse;
import org.springframework.data.domain.Page;

public interface AdminPromotionService {
    Page<AdminPromotionResponse> getPromotions(String tuKhoa, String loaiGiamGia, Boolean trangThai, int trang, int size);

    AdminPromotionResponse getPromotionById(Long maKhuyenMai);

    AdminPromotionResponse createPromotion(AdminPromotionRequest req);

    AdminPromotionResponse updatePromotion(Long maKhuyenMai, AdminPromotionRequest req);

    AdminPromotionResponse toggleStatus(Long maKhuyenMai);

    void deletePromotion(Long maKhuyenMai);
}
