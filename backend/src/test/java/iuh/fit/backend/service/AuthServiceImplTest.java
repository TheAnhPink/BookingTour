package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.DangKyRequest;
import iuh.fit.backend.dto.request.DangNhapRequest;
import iuh.fit.backend.dto.response.DangNhapResponse;
import iuh.fit.backend.dto.response.NguoiDungDTO;
import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.entity.VaiTro;
import iuh.fit.backend.repository.NguoiDungRepository;
import iuh.fit.backend.security.JwtService;
import iuh.fit.backend.security.UserPrincipal;
import iuh.fit.backend.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private NguoiDungRepository nguoiDungRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "tgHetHan", 86400000L);
    }

    @Test
    void dangKy_thanhCong_maHoaMatKhauVaGanVaiTroKhachHang() {
        DangKyRequest req = new DangKyRequest();
        req.setHoTen("Nguyễn Văn An");
        req.setEmail("an.test@gmail.com");
        req.setMatKhau("12345678");
        req.setSoDienThoai("0901234567");
        req.setNgaySinh(LocalDate.of(2000, 5, 10));
        req.setCccdHoChieu("012345678901");

        when(nguoiDungRepository.existsByEmail("an.test@gmail.com")).thenReturn(false);
        when(nguoiDungRepository.existsBySoDienThoai("0901234567")).thenReturn(false);
        when(passwordEncoder.encode("12345678")).thenReturn("$2a$10$hashedPassword");
        when(nguoiDungRepository.save(any(NguoiDung.class))).thenAnswer(inv -> {
            NguoiDung nd = inv.getArgument(0);
            nd.setMaNguoiDung(10L);
            return nd;
        });

        NguoiDungDTO ketQua = authService.dangKy(req);

        assertNotNull(ketQua);
        assertEquals(10L, ketQua.getMaNguoiDung());
        assertEquals("an.test@gmail.com", ketQua.getEmail());
        assertEquals("KHACH_HANG", ketQua.getVaiTro());
        assertTrue(ketQua.getTrangThai());
        verify(passwordEncoder).encode("12345678");
        verify(nguoiDungRepository).save(any(NguoiDung.class));
    }

    @Test
    void dangKy_trungEmail_nemLoiRuntime() {
        DangKyRequest req = new DangKyRequest();
        req.setEmail("trung@gmail.com");
        when(nguoiDungRepository.existsByEmail("trung@gmail.com")).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> authService.dangKy(req));
        assertTrue(ex.getMessage().contains("Email"));
        verify(nguoiDungRepository, never()).save(any());
    }

    @Test
    void dangKy_trungSoDienThoai_nemLoiRuntime() {
        DangKyRequest req = new DangKyRequest();
        req.setEmail("moi@gmail.com");
        req.setSoDienThoai("0901234567");
        when(nguoiDungRepository.existsByEmail("moi@gmail.com")).thenReturn(false);
        when(nguoiDungRepository.existsBySoDienThoai("0901234567")).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> authService.dangKy(req));
        assertTrue(ex.getMessage().contains("Số điện thoại"));
        verify(nguoiDungRepository, never()).save(any());
    }

    @Test
    void dangNhap_thanhCong_traVeJwtToken() {
        DangNhapRequest req = new DangNhapRequest();
        req.setDinhDanh("an@gmail.com");
        req.setMatKhau("12345678");

        NguoiDung nd = new NguoiDung();
        nd.setMaNguoiDung(1L);
        nd.setHoTen("Nguyễn Văn An");
        nd.setEmail("an@gmail.com");
        nd.setMatKhau("$2a$10$hashed");
        nd.setVaiTro(VaiTro.KHACH_HANG);
        nd.setTrangThai(true);

        UserPrincipal principal = UserPrincipal.from(nd);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(jwtService.generateToken("an@gmail.com", 1L, "ROLE_KHACH_HANG")).thenReturn("jwt-token-mau");
        when(nguoiDungRepository.findById(1L)).thenReturn(Optional.of(nd));

        DangNhapResponse res = authService.dangNhap(req);

        assertEquals("jwt-token-mau", res.getMaTruyCap());
        assertEquals("Bearer", res.getLoaiToken());
        assertEquals(86400L, res.getThoiGianHetHan());
        assertEquals("an@gmail.com", res.getNguoiDung().getEmail());
    }

    @Test
    void dangNhap_saiMatKhau_nemLoiThongBaoRoRang() {
        DangNhapRequest req = new DangNhapRequest();
        req.setDinhDanh("an@gmail.com");
        req.setMatKhau("sai-mat-khau");

        when(authenticationManager.authenticate(any()))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> authService.dangNhap(req));
        assertTrue(ex.getMessage().contains("không đúng"));
    }
}
