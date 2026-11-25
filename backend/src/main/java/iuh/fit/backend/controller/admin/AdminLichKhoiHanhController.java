package iuh.fit.backend.controller.admin;

import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.service.LichKhoiHanhService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/lich-khoi-hanh")
public class AdminLichKhoiHanhController {
    private final LichKhoiHanhService lichKhoiHanhService;

    public AdminLichKhoiHanhController(LichKhoiHanhService lichKhoiHanhService) {
        this.lichKhoiHanhService = lichKhoiHanhService;
    }

    @PostMapping
    public ResponseEntity<LichKhoiHanh> themLichKhoiHanh(@Valid @RequestBody LichKhoiHanh lichKhoiHanh){
        LichKhoiHanh l= lichKhoiHanhService.themVaCapNhatLichKhoiHanhVaKhachSanChoTour(lichKhoiHanh);
        return ResponseEntity.status(HttpStatus.CREATED).body(l);
    }

    @PutMapping("/{maLichKhoiHanh}")
    public ResponseEntity<LichKhoiHanh> capNhatLichKhoiHanh(@Valid @RequestBody LichKhoiHanh lichKhoiHanh, @PathVariable Long maLichKhoiHanh){
        lichKhoiHanh.setMaLichKhoiHanh(maLichKhoiHanh);
        LichKhoiHanh l=lichKhoiHanhService.themVaCapNhatLichKhoiHanhVaKhachSanChoTour(lichKhoiHanh);
        return ResponseEntity.ok(l);
    }

    @DeleteMapping("/{maLichKhoiHanh}")
    public ResponseEntity<String> xoaLichKhoiHanh(@PathVariable Long maLichKhoiHanh){
        lichKhoiHanhService.xoaLichKhoiHanh(maLichKhoiHanh);
        return ResponseEntity.ok("Đã cập nhật thành công lịch khởi hành có mã: "+maLichKhoiHanh);
    }
}
