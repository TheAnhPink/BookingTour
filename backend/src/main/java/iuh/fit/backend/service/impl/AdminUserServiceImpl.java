package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminCreateUserRequest;
import iuh.fit.backend.dto.request.admin.AdminUpdateUserRequest;
import iuh.fit.backend.dto.response.admin.AdminUserResponse;
import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.entity.VaiTro;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.DonHangRepository;
import iuh.fit.backend.repository.NguoiDungRepository;
import iuh.fit.backend.security.SecurityUtils;
import iuh.fit.backend.service.AdminUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class AdminUserServiceImpl implements AdminUserService {

    private final NguoiDungRepository nguoiDungRepository;
    private final DonHangRepository donHangRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminUserResponse> getUsers(String tuKhoa, String vaiTro, Boolean trangThai, int trang, int size) {
        String keyword = null;
        if (tuKhoa != null && !tuKhoa.trim().isEmpty()) {
            keyword = tuKhoa.trim();
            if (keyword.length() > 100) {
                throw new RuntimeException("Từ khóa tìm kiếm không được vượt quá 100 ký tự");
            }
        }

        VaiTro roleEnum = null;
        if (vaiTro != null && !vaiTro.trim().isEmpty()) {
            roleEnum = parseVaiTro(vaiTro);
        }

        Pageable pageable = PageRequest.of(trang, size, Sort.by("maNguoiDung").descending());
        return nguoiDungRepository.searchAdminUsers(keyword, roleEnum, trangThai, pageable)
                .map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminUserResponse getUserById(Long maNguoiDung) {
        NguoiDung nd = nguoiDungRepository.findById(maNguoiDung)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tài khoản có mã: " + maNguoiDung));
        return toResponse(nd);
    }

    @Override
    @Transactional
    public AdminUserResponse createUser(AdminCreateUserRequest req) {
        String email = req.getEmail().trim();
        String sdt = req.getSoDienThoai().trim();

        if (nguoiDungRepository.existsByEmail(email)) {
            throw new RuntimeException("Email đã được sử dụng!");
        }
        if (nguoiDungRepository.existsBySoDienThoai(sdt)) {
            throw new RuntimeException("Số điện thoại đã được sử dụng!");
        }

        NguoiDung nd = new NguoiDung();
        nd.setHoTen(req.getHoTen().trim());
        nd.setEmail(email);
        nd.setMatKhau(passwordEncoder.encode(req.getMatKhau()));
        nd.setSoDienThoai(sdt);
        nd.setNgaySinh(req.getNgaySinh());
        nd.setCccdHoChieu(req.getCccdHoChieu().trim().toUpperCase());
        nd.setVaiTro(parseVaiTro(req.getVaiTro()));
        nd.setTrangThai(true);
        nd.setNgayTao(LocalDate.now());

        return toResponse(nguoiDungRepository.save(nd));
    }

    @Override
    @Transactional
    public AdminUserResponse updateUser(Long maNguoiDung, AdminUpdateUserRequest req) {
        NguoiDung nd = nguoiDungRepository.findById(maNguoiDung)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tài khoản có mã: " + maNguoiDung));

        String sdt = req.getSoDienThoai().trim();
        if (nguoiDungRepository.existsBySoDienThoaiAndMaNguoiDungNot(sdt, maNguoiDung)) {
            throw new RuntimeException("Số điện thoại đã được tài khoản khác sử dụng!");
        }

        VaiTro newRole = parseVaiTro(req.getVaiTro());
        Long currentAdminId = getCurrentAdminIdSafe();
        if (Objects.equals(currentAdminId, maNguoiDung) && newRole != VaiTro.QUAN_TRI_VIEN) {
            throw new RuntimeException("Không thể tự hạ quyền quản trị viên của chính bạn!");
        }

        nd.setHoTen(req.getHoTen().trim());
        nd.setSoDienThoai(sdt);
        nd.setNgaySinh(req.getNgaySinh());
        nd.setCccdHoChieu(req.getCccdHoChieu().trim().toUpperCase());
        nd.setVaiTro(newRole);

        return toResponse(nguoiDungRepository.save(nd));
    }

    @Override
    @Transactional
    public AdminUserResponse toggleUserStatus(Long maNguoiDung) {
        NguoiDung nd = nguoiDungRepository.findById(maNguoiDung)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tài khoản có mã: " + maNguoiDung));

        Long currentAdminId = getCurrentAdminIdSafe();
        if (Objects.equals(currentAdminId, maNguoiDung)) {
            throw new RuntimeException("Không thể tự khóa tài khoản quản trị viên đang đăng nhập!");
        }

        nd.setTrangThai(!Boolean.TRUE.equals(nd.getTrangThai()));
        return toResponse(nguoiDungRepository.save(nd));
    }

    @Override
    @Transactional
    public void deleteUser(Long maNguoiDung) {
        if (!nguoiDungRepository.existsById(maNguoiDung)) {
            throw new NotFoundException("Không tìm thấy tài khoản có mã: " + maNguoiDung);
        }

        Long currentAdminId = getCurrentAdminIdSafe();
        if (Objects.equals(currentAdminId, maNguoiDung)) {
            throw new RuntimeException("Không thể tự xóa tài khoản quản trị viên đang đăng nhập!");
        }

        // Chỉ được xóa tài khoản chưa từng phát sinh đơn hàng
        if (donHangRepository.existsByNguoiDung_MaNguoiDung(maNguoiDung)) {
            throw new RuntimeException("Không thể xóa tài khoản đã phát sinh đơn hàng, vui lòng sử dụng chức năng khóa tài khoản");
        }

        try {
            nguoiDungRepository.deleteById(maNguoiDung);
            nguoiDungRepository.flush();
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa tài khoản đã phát sinh dữ liệu liên quan, vui lòng sử dụng chức năng khóa tài khoản");
        }
    }

    private VaiTro parseVaiTro(String raw) {
        try {
            return VaiTro.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Vai trò chỉ chấp nhận KHACH_HANG hoặc QUAN_TRI_VIEN");
        }
    }

    private Long getCurrentAdminIdSafe() {
        try {
            return SecurityUtils.getCurrentUserId();
        } catch (Exception e) {
            return null;
        }
    }

    private AdminUserResponse toResponse(NguoiDung nd) {
        boolean active = Boolean.TRUE.equals(nd.getTrangThai());
        String roleName = nd.getVaiTro() != null ? nd.getVaiTro().name() : null;
        String tenVaiTro = nd.getVaiTro() == VaiTro.QUAN_TRI_VIEN ? "Quản trị viên" : "Khách hàng";

        return AdminUserResponse.builder()
                .maNguoiDung(nd.getMaNguoiDung())
                .hoTen(nd.getHoTen())
                .email(nd.getEmail())
                .soDienThoai(nd.getSoDienThoai())
                .ngaySinh(nd.getNgaySinh())
                .cccdHoChieu(nd.getCccdHoChieu())
                .vaiTro(roleName)
                .tenVaiTro(tenVaiTro)
                .trangThai(active)
                .tenTrangThai(active ? "Hoạt động" : "Bị khóa")
                .ngayTao(nd.getNgayTao())
                .soDonHang(donHangRepository.countByNguoiDung_MaNguoiDung(nd.getMaNguoiDung()))
                .build();
    }
}
