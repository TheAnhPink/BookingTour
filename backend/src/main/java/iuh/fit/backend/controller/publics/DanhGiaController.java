package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.repository.DanhGiaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/danh-gia")
public class DanhGiaController {

    private final DanhGiaRepository danhGiaRepository;

    public DanhGiaController(DanhGiaRepository danhGiaRepository) {
        this.danhGiaRepository = danhGiaRepository;
    }

    @GetMapping("/tour/{maTour}")
    public ResponseEntity<List<DanhGiaDTO>> getReviewsByTour(@PathVariable Long maTour) {
        return ResponseEntity.ok(danhGiaRepository.findByTour_MaTour(maTour));
    }
}