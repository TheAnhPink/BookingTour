package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminPromotionRequest;
import iuh.fit.backend.dto.response.admin.AdminPromotionResponse;
import iuh.fit.backend.entity.KhuyenMai;
import iuh.fit.backend.entity.LoaiGiamGia;
import iuh.fit.backend.exception.FieldValidationException;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.DonHangRepository;
import iuh.fit.backend.repository.KhuyenMaiRepository;
import iuh.fit.backend.service.AdminPromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminPromotionServiceImpl implements AdminPromotionService {

    private final KhuyenMaiRepository khuyenMaiRepository;
    private final DonHangRepository donHangRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminPromotionResponse> getPromotions(String tuKhoa, String loaiGiamGia, Boolean trangThai, int trang, int size) {
        String keyword = (tuKhoa != null && !tuKhoa.trim().isEmpty()) ? tuKhoa.trim() : null;
        LoaiGiamGia loaiEnum = parseLoaiGiamGia(loaiGiamGia, false);
        int pageIndex = Math.max(trang, 0);
        int pageSize = Math.min(Math.max(size, 1), 100);

        Pageable pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "maKhuyenMai"));
        return khuyenMaiRepository.searchAdminPromotions(keyword, loaiEnum, trangThai, pageable)
                .map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminPromotionResponse getPromotionById(Long maKhuyenMai) {
        return toResponse(findOrThrow(maKhuyenMai));
    }

    @Override
    @Transactional
    public AdminPromotionResponse createPromotion(AdminPromotionRequest req) {
        LoaiGiamGia loaiEnum = parseLoaiGiamGia(req.getLoaiGiamGia(), true);

        Map<String, String> fieldErrors = new LinkedHashMap<>();
        LocalDateTime now = LocalDateTime.now();
        if (req.getNgayKetThuc() != null && !req.getNgayKetThuc().isAfter(now)) {
            fieldErrors.put("ngayKetThuc", "Ngày kết thúc phải ở trong tương lai");
        }
        if (!fieldErrors.isEmpty()) {
            throw new FieldValidationException(fieldErrors);
        }

        KhuyenMai km = new KhuyenMai();
        applyFields(km, req, loaiEnum);
        km.setSoLuongDaDung(0);

        return toResponse(khuyenMaiRepository.save(km));
    }

    @Override
    @Transactional
    public AdminPromotionResponse updatePromotion(Long maKhuyenMai, AdminPromotionRequest req) {
        KhuyenMai km = findOrThrow(maKhuyenMai);
        LoaiGiamGia loaiEnum = parseLoaiGiamGia(req.getLoaiGiamGia(), true);

        int daDung = km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0;
        if (req.getSoLuongToiDa() != null && req.getSoLuongToiDa() < daDung) {
            Map<String, String> errors = new LinkedHashMap<>();
            errors.put("soLuongToiDa", "Số lượng tối đa không được nhỏ hơn số lượt đã dùng (" + daDung + ")");
            throw new FieldValidationException(errors);
        }

        applyFields(km, req, loaiEnum);
        return toResponse(khuyenMaiRepository.save(km));
    }

    @Override
    @Transactional
    public AdminPromotionResponse toggleStatus(Long maKhuyenMai) {
        KhuyenMai km = findOrThrow(maKhuyenMai);
        boolean nextStatus = !Boolean.TRUE.equals(km.getTrangThai());
        km.setTrangThai(nextStatus);
        return toResponse(khuyenMaiRepository.save(km));
    }

    @Override
    @Transactional
    public void deletePromotion(Long maKhuyenMai) {
        KhuyenMai km = findOrThrow(maKhuyenMai);
        boolean daCoDonHang = donHangRepository.existsByKhuyenMai_MaKhuyenMai(maKhuyenMai);
        int daDung = km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0;

        if (daCoDonHang || daDung > 0) {
            throw new RuntimeException("Khuyến mãi đã được áp dụng cho đơn hàng nên không thể xóa. Hãy tạm tắt trạng thái thay vì xóa.");
        }

        khuyenMaiRepository.delete(km);
    }

    private KhuyenMai findOrThrow(Long maKhuyenMai) {
        return khuyenMaiRepository.findById(maKhuyenMai)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khuyến mãi với mã: " + maKhuyenMai));
    }

    private LoaiGiamGia parseLoaiGiamGia(String raw, boolean required) {
        if (raw == null || raw.trim().isEmpty()) {
            if (required) {
                Map<String, String> errors = new LinkedHashMap<>();
                errors.put("loaiGiamGia", "Loại giảm giá không được để trống");
                throw new FieldValidationException(errors);
            }
            return null;
        }
        String normalized = raw.trim().toUpperCase(Locale.ROOT);
        for (LoaiGiamGia item : LoaiGiamGia.values()) {
            if (item.name().equals(normalized) || item.getTenHT().equalsIgnoreCase(raw.trim())) {
                return item;
            }
        }
        Map<String, String> errors = new LinkedHashMap<>();
        errors.put("loaiGiamGia", "Loại giảm giá không hợp lệ");
        throw new FieldValidationException(errors);
    }

    private void applyFields(KhuyenMai km, AdminPromotionRequest req, LoaiGiamGia loaiEnum) {
        km.setTenChuongTrinh(req.getTenChuongTrinh().trim());
        km.setMoTa(req.getMoTa() != null && !req.getMoTa().trim().isEmpty() ? req.getMoTa().trim() : null);
        km.setLoaiGiamGia(loaiEnum);
        km.setGiaTriGiam(req.getGiaTriGiam());
        km.setGiamToiDa(loaiEnum == LoaiGiamGia.PHAN_TRAM ? req.getGiamToiDa() : null);
        km.setNgayBatDau(req.getNgayBatDau());
        km.setNgayKetThuc(req.getNgayKetThuc());
        km.setSoLuongToiDa(req.getSoLuongToiDa());
        km.setTrangThai(req.getTrangThai() != null ? req.getTrangThai() : true);
    }

    private AdminPromotionResponse toResponse(KhuyenMai km) {
        long soDonHang = donHangRepository.countByKhuyenMai_MaKhuyenMai(km.getMaKhuyenMai());
        return AdminPromotionResponse.builder()
                .maKhuyenMai(km.getMaKhuyenMai())
                .tenChuongTrinh(km.getTenChuongTrinh())
                .moTa(km.getMoTa())
                .loaiGiamGia(km.getLoaiGiamGia() != null ? km.getLoaiGiamGia().name() : null)
                .tenLoaiGiamGia(km.getLoaiGiamGia() != null ? km.getLoaiGiamGia().getTenHT() : null)
                .giaTriGiam(km.getGiaTriGiam())
                .giamToiDa(km.getGiamToiDa())
                .ngayBatDau(km.getNgayBatDau())
                .ngayKetThuc(km.getNgayKetThuc())
                .soLuongToiDa(km.getSoLuongToiDa())
                .soLuongDaDung(km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0)
                .trangThai(Boolean.TRUE.equals(km.getTrangThai()))
                .dangHieuLuc(km.kiemTraHieuLuc())
                .soDonHangDaDung(soDonHang)
                .build();
    }
}
