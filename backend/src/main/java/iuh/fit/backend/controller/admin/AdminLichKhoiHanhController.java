package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminLichKhoiHanhRequest;
import iuh.fit.backend.dto.response.admin.AdminLichKhoiHanhResponse;
import iuh.fit.backend.service.LichKhoiHanhService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/lich-khoi-hanh")
public class AdminLichKhoiHanhController {
    private final LichKhoiHanhService lichKhoiHanhService;

    public AdminLichKhoiHanhController(LichKhoiHanhService lichKhoiHanhService) {
        this.lichKhoiHanhService = lichKhoiHanhService;
    }

    @GetMapping("/tour/{maTour}")
    public ResponseEntity<List<AdminLichKhoiHanhResponse>> getByTour(@PathVariable Long maTour) {
        return ResponseEntity.ok(lichKhoiHanhService.getAdminByMaTour(maTour));
    }

    @PostMapping
    public ResponseEntity<AdminLichKhoiHanhResponse> themLichKhoiHanh(
            @Valid @RequestBody AdminLichKhoiHanhRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(lichKhoiHanhService.saveAdmin(req, null));
    }

    @PutMapping("/{maLichKhoiHanh}")
    public ResponseEntity<AdminLichKhoiHanhResponse> capNhatLichKhoiHanh(
            @Valid @RequestBody AdminLichKhoiHanhRequest req,
            @PathVariable Long maLichKhoiHanh
    ) {
        return ResponseEntity.ok(lichKhoiHanhService.saveAdmin(req, maLichKhoiHanh));
    }

    @DeleteMapping("/{maLichKhoiHanh}")
    public ResponseEntity<String> xoaLichKhoiHanh(@PathVariable Long maLichKhoiHanh) {
        lichKhoiHanhService.xoaLichKhoiHanh(maLichKhoiHanh);
        return ResponseEntity.ok("Đã xóa lịch khởi hành có mã: " + maLichKhoiHanh);
    }
}
