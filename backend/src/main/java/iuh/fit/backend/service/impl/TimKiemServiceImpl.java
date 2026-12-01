package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.HeaderSearchResponse;
import iuh.fit.backend.dto.response.HeaderSearchResponse.DealSuggestionDTO;
import iuh.fit.backend.dto.response.LoaiTourDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.repository.KhuyenMaiRepository;
import iuh.fit.backend.repository.LoaiTourRepository;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.TimKiemService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TimKiemServiceImpl implements TimKiemService {

    private final TourRepository tourRepository;
    private final LoaiTourRepository loaiTourRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;

    public TimKiemServiceImpl(
            TourRepository tourRepository,
            LoaiTourRepository loaiTourRepository,
            KhuyenMaiRepository khuyenMaiRepository
    ) {
        this.tourRepository = tourRepository;
        this.loaiTourRepository = loaiTourRepository;
        this.khuyenMaiRepository = khuyenMaiRepository;
    }

    @Override
    public HeaderSearchResponse goiYTimKiem(String keyword, int limit) {
        if (keyword == null || keyword.isBlank()) {
            return new HeaderSearchResponse(List.of(), List.of(), List.of());
        }

        String kw = keyword.trim();
        int safeLimit = Math.max(1, Math.min(limit, 10));
        PageRequest page = PageRequest.of(0, safeLimit);

        List<TourDTO> tours = tourRepository.searchForHeader(kw, page)
                .stream()
                .map(t -> new TourDTO(
                        t.getMaTour(),
                        t.getTenTour(),
                        t.getDiemDen(),
                        t.getGiaNguoiLon(),
                        t.getHinhAnhChinh(),
                        t.getLoaiTour() != null ? t.getLoaiTour().getTenLoai() : null
                ))
                .toList();

        List<LoaiTourDTO> loaiTours = loaiTourRepository.searchForHeader(kw, page)
                .stream()
                .map(lt -> new LoaiTourDTO(lt.getMaLoaiTour(), lt.getTenLoai(), lt.getMoTa()))
                .toList();

        // Lọc khuyến mãi khớp từ khóa (đổi tên getter cho đúng entity KhuyenMai của bạn)
        String lowerKw = kw.toLowerCase();
        List<DealSuggestionDTO> deals = khuyenMaiRepository.findAll()
                .stream()
                .filter(km -> {
                    String ten = km.getTenChuongTrinh() != null ? km.getTenChuongTrinh() : "";
                    String moTa = km.getMoTa() != null ? km.getMoTa() : "";
                    return (ten + " " + moTa).toLowerCase().contains(lowerKw);
                })
                .limit(safeLimit)
                .map(km -> {
                    boolean isPercent = km.getLoaiGiamGia() != null
                            && "PHAN_TRAM".equalsIgnoreCase(km.getLoaiGiamGia().name());
                    Double phanTram = isPercent && km.getGiaTriGiam() != null
                            ? km.getGiaTriGiam().doubleValue()
                            : null;
                    Double soTien = !isPercent && km.getGiaTriGiam() != null
                            ? km.getGiaTriGiam().doubleValue()
                            : null;

                    return new DealSuggestionDTO(
                            km.getMaKhuyenMai(),
                            km.getTenChuongTrinh(),
                            km.getLoaiGiamGia() != null ? km.getLoaiGiamGia().name() : null,
                            phanTram,
                            soTien
                    );
                })
                .toList();

        return new HeaderSearchResponse(deals, tours, loaiTours);
    }
}