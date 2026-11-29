package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.request.CapNhatGioHangRequest;
import iuh.fit.backend.dto.request.GioHangRequest;
import iuh.fit.backend.dto.response.GioHangResponse;
import iuh.fit.backend.service.GioHangService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gio-hang")
public class GioHangController {

    private final GioHangService gioHangService;

    public GioHangController(GioHangService gioHangService) {
        this.gioHangService = gioHangService;
    }

    // Lấy toàn bộ giỏ hàng
    @GetMapping
    public ResponseEntity<List<GioHangResponse>> getAll(HttpSession session) {
        return ResponseEntity.ok(gioHangService.getGioHang(session));
    }

    // Thêm tour vào giỏ (Truyền lên mã lịch khởi hành và số lượng từng loại khách)
    @PostMapping
    public ResponseEntity<List<GioHangResponse>> themTourVaoGio(
            @Valid @RequestBody GioHangRequest request,
            HttpSession session) {
        return ResponseEntity.ok(
                gioHangService.themGioHang(
                        request.getMaLichKhoiHanh(),
                        request.getSoLuongNguoiLon(),
                        request.getSoLuongTreEm(),
                        request.getSoLuongEmBe(),
                        session)
        );
    }

    // Cập nhật số lượng khách của 1 lịch khởi hành trong giỏ
    @PutMapping("/{maLichKhoiHanh}")
    public ResponseEntity<List<GioHangResponse>> capNhatSoLuong(
            @PathVariable Long maLichKhoiHanh,
            @Valid @RequestBody CapNhatGioHangRequest request,
            HttpSession session
    ) {
        return ResponseEntity.ok(
                gioHangService.capNhatSoLuong(
                        maLichKhoiHanh,
                        request.getSoLuongNguoiLon(),
                        request.getSoLuongTreEm(),
                        request.getSoLuongEmBe(),
                        session
                )
        );
    }

    // Xóa 1 lịch khởi hành khỏi giỏ
    @DeleteMapping("/{maLichKhoiHanh}")
    public ResponseEntity<List<GioHangResponse>> xoaTour(
            @PathVariable Long maLichKhoiHanh,
            HttpSession session
    ) {
        return ResponseEntity.ok(gioHangService.xoaTour(maLichKhoiHanh, session));
    }

    // Xóa sạch giỏ hàng (Dùng khi thanh toán xong hoặc user muốn xóa hết)
    @DeleteMapping
    public ResponseEntity<Void> xoaGioHang(HttpSession session) {
        gioHangService.xoaGioHang(session);
        return ResponseEntity.noContent().build();
    }
}