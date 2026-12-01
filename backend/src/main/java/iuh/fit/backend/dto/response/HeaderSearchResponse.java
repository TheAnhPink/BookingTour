package iuh.fit.backend.dto.response;

import java.util.List;

public record HeaderSearchResponse(
        List<DealSuggestionDTO> deals,
        List<TourDTO> tours,
        List<LoaiTourDTO> loaiTours
) {
    public record DealSuggestionDTO(
            Long maKhuyenMai,
            String tenKhuyenMai,
            String maCode,
            Double phanTramGiam,
            Double soTienGiam
    ) {}
}