package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminLichTrinhRequest;
import iuh.fit.backend.dto.response.admin.AdminLichTrinhResponse;
import iuh.fit.backend.service.LichTrinhService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminLichTrinhController {

    private final LichTrinhService lichTrinhService;

    @GetMapping("/tours/{maTour}/lich-trinh")
    public ResponseEntity<List<AdminLichTrinhResponse>> getByTour(@PathVariable Long maTour) {
        return ResponseEntity.ok(lichTrinhService.getByMaTour(maTour));
    }

    @PostMapping("/tours/{maTour}/lich-trinh")
    public ResponseEntity<AdminLichTrinhResponse> create(
            @PathVariable Long maTour,
            @Valid @RequestBody AdminLichTrinhRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(lichTrinhService.create(maTour, req));
    }

    @PutMapping("/lich-trinh/{maLichTrinh}")
    public ResponseEntity<AdminLichTrinhResponse> update(
            @PathVariable Long maLichTrinh,
            @Valid @RequestBody AdminLichTrinhRequest req
    ) {
        return ResponseEntity.ok(lichTrinhService.update(maLichTrinh, req));
    }

    @DeleteMapping("/lich-trinh/{maLichTrinh}")
    public ResponseEntity<String> delete(@PathVariable Long maLichTrinh) {
        lichTrinhService.delete(maLichTrinh);
        return ResponseEntity.ok("Đã xóa lịch trình có mã: " + maLichTrinh);
    }
}
