package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminTourRequest;
import iuh.fit.backend.dto.response.admin.AdminTourRespone;
import iuh.fit.backend.service.TourService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/tours")
public class AdminTourController {
    private final TourService tourService;

    public AdminTourController(TourService tourService) {
        this.tourService = tourService;
    }

    @GetMapping
    public ResponseEntity<Page<AdminTourRespone>> getDanhSachTourAdmin(
            @RequestParam(required = false) String tenTim,
            @RequestParam(required = false) Long maLoaiTim,
            @RequestParam(required = false) String trangThai,
            @RequestParam(defaultValue = "0") int trang,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(tourService.getAdminTours(tenTim, maLoaiTim, trangThai, trang, size));
    }

    @GetMapping("/{maTour}")
    public ResponseEntity<AdminTourRespone> getChiTietTourAdmin(@PathVariable Long maTour) {
        return ResponseEntity.ok(tourService.getAdminTourById(maTour));
    }

    @PostMapping
    public ResponseEntity<AdminTourRespone> themTour(@Valid @RequestBody AdminTourRequest request) {
        AdminTourRespone created = tourService.saveAdminTour(request, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{maTour}")
    public ResponseEntity<AdminTourRespone> capNhatTour(
            @Valid @RequestBody AdminTourRequest request,
            @PathVariable Long maTour
    ) {
        AdminTourRespone updated = tourService.saveAdminTour(request, maTour);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{maTour}")
    public ResponseEntity<String> xoaTour(@PathVariable Long maTour) {
        tourService.delete(maTour);
        return ResponseEntity.ok("Đã xóa Tour có mã: " + maTour);
    }
}