package iuh.fit.backend.controller;

import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.KhuyenMaiDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

    private final HomeService homeService;

    @GetMapping("/banner")
    public ResponseEntity<?> getBanner() {
        return ResponseEntity.ok(Map.of("imageUrl", homeService.getBannerImageUrl()));
    }

    @GetMapping("/featured-tours")
    public ResponseEntity<List<TourDTO>> getFeaturedTours() {
        return ResponseEntity.ok(homeService.getFeaturedTours());
    }

    @GetMapping("/latest-reviews")
    public ResponseEntity<List<DanhGiaDTO>> getLatestReviews() {
        return ResponseEntity.ok(homeService.getLatestReviews());
    }

    @GetMapping("/active-deals")
    public ResponseEntity<List<KhuyenMaiDTO>> getActiveDeals() {
        return ResponseEntity.ok(homeService.getActiveDeals());
    }
}