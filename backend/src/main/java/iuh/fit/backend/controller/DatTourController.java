package iuh.fit.backend.controller;

import iuh.fit.backend.dto.request.DatTourRequest;
import iuh.fit.backend.dto.response.DatTourResponse;
import iuh.fit.backend.security.SecurityUtils;
import iuh.fit.backend.service.DatTourService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dat-tour")
public class DatTourController {

    private final DatTourService datTourService;

    public DatTourController(DatTourService datTourService) {
        this.datTourService = datTourService;
    }

    @PostMapping
    public ResponseEntity<?> datTour(@RequestBody DatTourRequest request) {
        try {
            // Lấy ID người dùng từ JWT Token (bắt buộc phải đăng nhập mới được đặt)
            Long maNguoiDung = SecurityUtils.getCurrentUserId();

            DatTourResponse response = datTourService.datTour(request, maNguoiDung);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}