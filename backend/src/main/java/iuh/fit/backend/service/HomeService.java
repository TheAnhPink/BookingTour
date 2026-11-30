package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.KhuyenMaiDTO;
import iuh.fit.backend.dto.response.TourDTO;

import java.util.List;

public interface HomeService {
    String getBannerImageUrl();
    List<TourDTO> getFeaturedTours();
    List<DanhGiaDTO> getLatestReviews();
    List<KhuyenMaiDTO> getActiveDeals();

}