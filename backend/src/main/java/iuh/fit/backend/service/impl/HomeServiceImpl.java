package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.KhuyenMaiDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.entity.TrangThaiTour;
import iuh.fit.backend.repository.DanhGiaRepository;
import iuh.fit.backend.repository.KhuyenMaiRepository;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HomeServiceImpl implements HomeService {

    private final TourRepository tourRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;
    private final DanhGiaRepository danhGiaRepository;

    @Override
    public String getBannerImageUrl() {
        return tourRepository.findFirstByHinhAnhChinhIsNotNullOrderByMaTourDesc()
                .map(Tour::getHinhAnhChinh)
                .orElse("https://images.unsplash.com/photo-1549421255-70663d14bc16?q=80&w=2000");
    }

    @Override
    public List<TourDTO> getFeaturedTours() {
        // Lấy 4 tour đang HOAT_DONG mới nhất
        return tourRepository.findFeaturedTours(
                TrangThaiTour.HOAT_DONG,
                PageRequest.of(0, 4)
        );
    }

    @Override
    public List<DanhGiaDTO> getLatestReviews() {
        // Lấy 3 đánh giá mới nhất
        return danhGiaRepository.findLatestReviews(PageRequest.of(0, 3));
    }

    @Override
    public List<KhuyenMaiDTO> getActiveDeals() {
        return khuyenMaiRepository.findByTrangThaiTrueAndNgayKetThucAfter(LocalDateTime.now())
                .stream()
                .map(km -> new KhuyenMaiDTO(
                        km.getMaKhuyenMai(),
                        km.getTenChuongTrinh(),
                        km.getMoTa(),
                        km.getLoaiGiamGia(),
                        km.getGiaTriGiam(),
                        km.getGiamToiDa(),
                        km.getNgayBatDau(),
                        km.getNgayKetThuc()
                ))
                .collect(Collectors.toList());
    }
}