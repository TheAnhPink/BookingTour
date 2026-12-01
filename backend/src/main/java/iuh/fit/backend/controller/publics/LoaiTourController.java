package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.response.LoaiTourDTO;
import iuh.fit.backend.service.LoaiTourService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/loai-tour")
public class LoaiTourController {
    private final LoaiTourService loaiTourService;

    public LoaiTourController(LoaiTourService loaiTourService) {
        this.loaiTourService = loaiTourService;
    }

    @GetMapping
    public ResponseEntity<List<LoaiTourDTO>> findAll() {
        List<LoaiTourDTO> dsLoaiTour = loaiTourService.findAll();
        return ResponseEntity.ok(dsLoaiTour);
    }

    @GetMapping("/{maLoaiTour}")
    public ResponseEntity<LoaiTourDTO> findById(@PathVariable Long maLoaiTour) {
        return ResponseEntity.ok(loaiTourService.findById(maLoaiTour));
    }

    @GetMapping("/ten")
    public ResponseEntity<LoaiTourDTO> findByTenLoai(@RequestParam String tenLoai) {
        return ResponseEntity.ok(loaiTourService.findByTenLoai(tenLoai));
    }
}