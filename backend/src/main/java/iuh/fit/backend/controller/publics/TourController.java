package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.response.ChiTietTourDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.service.TourService;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tour")
public class TourController {
    private final TourService tourService;

    public TourController(TourService tourService) {
        this.tourService = tourService;
    }

    @GetMapping
    public ResponseEntity<Page<TourDTO>> getAndFindTour(
            @RequestParam(value = "tenTim", required = false) String tenTim,
            @RequestParam(required = false) Long maLoaiTim,

            // THÊM DÒNG NÀY ĐỂ NHẬN PHONG CÁCH TỪ URL
            @RequestParam(required = false) String phongCach,

            @RequestParam(required = false) BigDecimal giaMin,
            @RequestParam(required = false) BigDecimal giaMax,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate ngayKH,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate ngayKT,

            @RequestParam(defaultValue = "0") int trang,
            @RequestParam(defaultValue = "10") int size
    ){
        // Truyền phongCach xuống Service
        Page<TourDTO> dsTour= tourService.getTours(tenTim, maLoaiTim, phongCach, giaMin, giaMax, ngayKH, ngayKT, trang, size);
        return ResponseEntity.ok(dsTour);
    }

    @GetMapping("/{maTour}")
    public ResponseEntity<?> getThongTinTour(@PathVariable Long maTour){
        try {
            ChiTietTourDTO dto= tourService.getChiTietTour(maTour);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
    @PostMapping("/ai-feeling")
    public ResponseEntity<List<TourDTO>> getToursByAiFeeling(@RequestBody Map<String, String> body) {
        String userInput = body.get("message");
        if (userInput == null || userInput.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(tourService.getToursByAiFeeling(userInput));
    }
}