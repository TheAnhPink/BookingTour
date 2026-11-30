package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminCreateUserRequest;
import iuh.fit.backend.dto.request.admin.AdminUpdateUserRequest;
import iuh.fit.backend.dto.response.admin.AdminUserResponse;
import org.springframework.data.domain.Page;

public interface AdminUserService {
    Page<AdminUserResponse> getUsers(String tuKhoa, String vaiTro, Boolean trangThai, int trang, int size);
    AdminUserResponse getUserById(Long maNguoiDung);
    AdminUserResponse createUser(AdminCreateUserRequest req);
    AdminUserResponse updateUser(Long maNguoiDung, AdminUpdateUserRequest req);
    AdminUserResponse toggleUserStatus(Long maNguoiDung);
    void deleteUser(Long maNguoiDung);
}
