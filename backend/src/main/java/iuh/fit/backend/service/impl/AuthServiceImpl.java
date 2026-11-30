package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.CapNhatHoSoRequest;
import iuh.fit.backend.dto.request.DangKyRequest;
import iuh.fit.backend.dto.request.DangNhapRequest;
import iuh.fit.backend.dto.request.DoiMatKhauRequest;
import iuh.fit.backend.dto.response.DangNhapResponse;
import iuh.fit.backend.dto.response.NguoiDungDTO;
import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.entity.VaiTro;
import iuh.fit.backend.repository.NguoiDungRepository;
import iuh.fit.backend.security.JwtService;
import iuh.fit.backend.security.SecurityUtils;
import iuh.fit.backend.security.UserPrincipal;
import iuh.fit.backend.service.AuthService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class AuthServiceImpl implements AuthService {

    private final NguoiDungRepository nguoiDungRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.jwt.expiration-ms}")
    private long tgHetHan;

    public AuthServiceImpl(NguoiDungRepository nguoiDungRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           JwtService jwtService) {
        this.nguoiDungRepository = nguoiDungRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Override
    @Transactional
    public NguoiDungDTO dangKy(DangKyRequest req) {
        if (nguoiDungRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email đã được sử dụng!");
        }
        if (nguoiDungRepository.existsBySoDienThoai(req.getSoDienThoai())) {
            throw new RuntimeException("Số điện thoại đã được sử dụng!");
        }

        NguoiDung nd = new NguoiDung();
        nd.setHoTen(req.getHoTen());
        nd.setEmail(req.getEmail());
        // mã hóa BCrypt trước khi lưu
        nd.setMatKhau(passwordEncoder.encode(req.getMatKhau()));
        nd.setSoDienThoai(req.getSoDienThoai());
        nd.setNgaySinh(req.getNgaySinh());
        nd.setCccdHoChieu(req.getCccdHoChieu());
        nd.setVaiTro(VaiTro.KHACH_HANG);      // mặc định
        nd.setTrangThai(true);
        nd.setNgayTao(LocalDate.now());

        return toDTO(nguoiDungRepository.save(nd));
    }

    @Override
    public DangNhapResponse dangNhap(DangNhapRequest req) {
        try {

//            Tạo yêu cầu xác thực từ tài khoản và mật khẩu FE gửi lên.
//            DaoAuthenticationProvider tự gọi CustomUserDetailsService.loadUserByUsername() để tìm tài khoản trong DB.
//            Dùng PasswordEncoder.matches() kiểm tra mật khẩu FE nhập với mật khẩu đã mã hóa trong DB.
//            Nếu đúng, trả về Authentication đã xác thực, chứa thông tin người dùng (UserPrincipal).
//            Nếu sai, phát sinh lỗi xác thực.
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            req.getDinhDanh().trim(),
                            req.getMatKhau()));

            UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
            String token = jwtService.generateToken(
                    principal.getEmail(),
                    principal.getMaNguoiDung(),
                    principal.getAuthority());

            NguoiDung nd = nguoiDungRepository.findById(principal.getMaNguoiDung())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

            return DangNhapResponse.builder()
                    .maTruyCap(token)
                    .loaiToken("Bearer")
                    .thoiGianHetHan(tgHetHan / 1000)
                    .nguoiDung(toDTO(nd))
                    .build();
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Tài khoản hoặc mật khẩu không đúng!");
        } catch (DisabledException e) {
            throw new RuntimeException("Tài khoản đã bị khóa. Liên hệ quản trị viên!");
        }
    }

    @Override
    public NguoiDungDTO getCurrentUserInfo() {
        Long id = SecurityUtils.getCurrentUserId();
        NguoiDung nd = nguoiDungRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
        return toDTO(nd);
    }

    @Override
    @Transactional
    public NguoiDungDTO capNhatHoSo(CapNhatHoSoRequest req) {
        Long id = SecurityUtils.getCurrentUserId();
        NguoiDung nd = nguoiDungRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        String sdtMoi = req.getSoDienThoai().trim();
        if (nguoiDungRepository.existsBySoDienThoaiAndMaNguoiDungNot(sdtMoi, id)) {
            throw new RuntimeException("Số điện thoại đã được tài khoản khác sử dụng!");
        }

        nd.setHoTen(req.getHoTen().trim());
        nd.setSoDienThoai(sdtMoi);
        nd.setNgaySinh(req.getNgaySinh());
        nd.setCccdHoChieu(req.getCccdHoChieu().trim());

        return toDTO(nguoiDungRepository.save(nd));
    }

    @Override
    @Transactional
    public void doiMatKhau(DoiMatKhauRequest req) {
        Long id = SecurityUtils.getCurrentUserId();
        NguoiDung nd = nguoiDungRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (!passwordEncoder.matches(req.getMatKhauCu(), nd.getMatKhau())) {
            throw new RuntimeException("Mật khẩu cũ không đúng!");
        }
        nd.setMatKhau(passwordEncoder.encode(req.getMatKhauMoi()));
        nguoiDungRepository.save(nd);
    }

    private NguoiDungDTO toDTO(NguoiDung nd) {
        return NguoiDungDTO.builder()
                .maNguoiDung(nd.getMaNguoiDung())
                .hoTen(nd.getHoTen())
                .email(nd.getEmail())
                .soDienThoai(nd.getSoDienThoai())
                .ngaySinh(nd.getNgaySinh())
                .cccdHoChieu(nd.getCccdHoChieu())
                .vaiTro(nd.getVaiTro() != null ? nd.getVaiTro().name() : null)
                .trangThai(nd.getTrangThai())
                .ngayTao(nd.getNgayTao())
                .build();
    }
}