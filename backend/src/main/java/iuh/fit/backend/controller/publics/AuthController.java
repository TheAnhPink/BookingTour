package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.request.CapNhatHoSoRequest;
import iuh.fit.backend.dto.request.DangKyRequest;
import iuh.fit.backend.dto.request.DangNhapRequest;
import iuh.fit.backend.dto.request.DoiMatKhauRequest;
import iuh.fit.backend.dto.response.DangNhapResponse;
import iuh.fit.backend.dto.response.NguoiDungDTO;
import iuh.fit.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/dang-ky")
    public ResponseEntity<NguoiDungDTO> dangKy(@Valid @RequestBody DangKyRequest req) {
        return ResponseEntity.ok(authService.dangKy(req));
    }

    @PostMapping("/dang-nhap")
    public ResponseEntity<DangNhapResponse> dangNhap(@Valid @RequestBody DangNhapRequest req) {
        return ResponseEntity.ok(authService.dangNhap(req));
    }

//     Dùng để FE khôi phục session sau khi reload / mở lại app.
    @GetMapping("/me")
    public ResponseEntity<NguoiDungDTO> me() {
        return ResponseEntity.ok(authService.getCurrentUserInfo());
    }

    @PutMapping("/me")
    public ResponseEntity<NguoiDungDTO> capNhatHoSo(@Valid @RequestBody CapNhatHoSoRequest req) {
        return ResponseEntity.ok(authService.capNhatHoSo(req));
    }

    @PostMapping("/doi-mat-khau")
    public ResponseEntity<String> doiMatKhau(@Valid @RequestBody DoiMatKhauRequest req) {
        authService.doiMatKhau(req);
        return ResponseEntity.ok("Đổi mật khẩu thành công!");
    }
    @PostMapping("/dang-xuat")
    public ResponseEntity<String> dangXuat() {
        // Với JWT stateless, server KHÔNG giữ session → không có gì để xóa.
        // FE sẽ tự xóa token khỏi localStorage/SecureStore.
        return ResponseEntity.ok("Đăng xuất thành công!");
    }
}