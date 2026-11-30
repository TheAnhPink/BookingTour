package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.request.admin.AdminCreateUserRequest;
import iuh.fit.backend.dto.request.admin.AdminUpdateUserRequest;
import iuh.fit.backend.dto.response.admin.AdminUserResponse;
import iuh.fit.backend.service.AdminUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    // Xem danh sách, tìm kiếm & lọc tài khoản (phân trang)
    @GetMapping
    public ResponseEntity<Page<AdminUserResponse>> getDanhSachTaiKhoan(
            @RequestParam(required = false) String tuKhoa,
            @RequestParam(required = false) String vaiTro,
            @RequestParam(required = false) Boolean trangThai,
            @RequestParam(defaultValue = "0") int trang,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(adminUserService.getUsers(tuKhoa, vaiTro, trangThai, trang, size));
    }

    // Xem chi tiết tài khoản
    @GetMapping("/{maNguoiDung}")
    public ResponseEntity<AdminUserResponse> getChiTietTaiKhoan(@PathVariable Long maNguoiDung) {
        return ResponseEntity.ok(adminUserService.getUserById(maNguoiDung));
    }

    // Thêm tài khoản mới
    @PostMapping
    public ResponseEntity<AdminUserResponse> themTaiKhoan(@Valid @RequestBody AdminCreateUserRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminUserService.createUser(req));
    }

    // Cập nhật thông tin và phân quyền tài khoản
    @PutMapping("/{maNguoiDung}")
    public ResponseEntity<AdminUserResponse> capNhatTaiKhoan(
            @PathVariable Long maNguoiDung,
            @Valid @RequestBody AdminUpdateUserRequest req
    ) {
        return ResponseEntity.ok(adminUserService.updateUser(maNguoiDung, req));
    }

    // Khóa hoặc mở khóa tài khoản
    @PutMapping("/{maNguoiDung}/trang-thai")
    public ResponseEntity<AdminUserResponse> khoaMoKhoaTaiKhoan(@PathVariable Long maNguoiDung) {
        return ResponseEntity.ok(adminUserService.toggleUserStatus(maNguoiDung));
    }

    // Xóa tài khoản (chặn nếu đã có đơn hàng)
    @DeleteMapping("/{maNguoiDung}")
    public ResponseEntity<String> xoaTaiKhoan(@PathVariable Long maNguoiDung) {
        adminUserService.deleteUser(maNguoiDung);
        return ResponseEntity.ok("Xóa tài khoản thành công");
    }
}
