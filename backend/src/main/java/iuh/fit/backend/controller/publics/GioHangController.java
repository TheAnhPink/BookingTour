package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.request.CapNhatGioHangRequest;
import iuh.fit.backend.dto.request.GioHangRequest;
import iuh.fit.backend.entity.GioHangItem;
import iuh.fit.backend.service.GioHangService;
import iuh.fit.backend.service.impl.GioHangServiceImpl;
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

    @GetMapping
    public ResponseEntity<List<GioHangItem>> getAll(HttpSession session){
        return ResponseEntity.ok(gioHangService.getGioHang(session));
    }
    @PostMapping
    public ResponseEntity<List<GioHangItem>> themTourVaoGio(@Valid @RequestBody GioHangRequest gioHangRequest, HttpSession session){
        return ResponseEntity.ok(
                gioHangService.themGioHang(gioHangRequest.getMaTour(), gioHangRequest.getSoLuong(),session)
        );
    }

    @PutMapping("/{maTour}")
    public ResponseEntity<List<GioHangItem>> capNhatSoLuong(
            @PathVariable Long maTour,
            @Valid @RequestBody CapNhatGioHangRequest request,
            HttpSession session
    ) {
        return ResponseEntity.ok(
                gioHangService.capNhatSoLuong(
                        maTour,
                        request.getSoLuong(),
                        session
                )
        );
    }
    @DeleteMapping("/{maTour}")
    public ResponseEntity<List<GioHangItem>> xoaTour(
            @PathVariable Long maTour,
            HttpSession session
    ) {
        return ResponseEntity.ok(
                gioHangService.xoaTour(maTour, session)
        );
    }

    // Xóa toàn bộ giỏ hàng
    @DeleteMapping
    public ResponseEntity<Void> xoaGioHang(
            HttpSession session
    ) {
        gioHangService.xoaGioHang(session);

        return ResponseEntity.noContent().build();
    }
}
