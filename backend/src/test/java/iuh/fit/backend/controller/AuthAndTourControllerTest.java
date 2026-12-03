package iuh.fit.backend.controller;

import iuh.fit.backend.controller.publics.AuthController;
import iuh.fit.backend.controller.publics.TourController;
import iuh.fit.backend.dto.response.ChiTietTourDTO;
import iuh.fit.backend.dto.response.NguoiDungDTO;
import iuh.fit.backend.exception.GlobalExceptionHandler;
import iuh.fit.backend.service.AuthService;
import iuh.fit.backend.service.TourService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthAndTourControllerTest {

    @Mock private AuthService authService;
    @Mock private TourService tourService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(authService), new TourController(tourService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void dangKy_duLieuHopLe_tra200() throws Exception {
        NguoiDungDTO dto = NguoiDungDTO.builder()
                .maNguoiDung(1L)
                .hoTen("Nguyễn Văn An")
                .email("an.moi@gmail.com")
                .vaiTro("KHACH_HANG")
                .trangThai(true)
                .build();

        when(authService.dangKy(any())).thenReturn(dto);

        String body = """
                {
                  "hoTen": "Nguyễn Văn An",
                  "email": "an.moi@gmail.com",
                  "matKhau": "12345678",
                  "soDienThoai": "0901234567",
                  "ngaySinh": "2000-01-15",
                  "cccdHoChieu": "012345678901"
                }
                """;

        mockMvc.perform(post("/api/auth/dang-ky")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("an.moi@gmail.com"))
                .andExpect(jsonPath("$.vaiTro").value("KHACH_HANG"));
    }

    @Test
    void dangKy_duLieuKhongHopLe_tra400KemLoiTungTruong() throws Exception {
        String bodySai = """
                {
                  "hoTen": "",
                  "email": "khong-phai-email",
                  "matKhau": "123",
                  "soDienThoai": "12345",
                  "ngaySinh": "2020-01-01",
                  "cccdHoChieu": "12"
                }
                """;

        mockMvc.perform(post("/api/auth/dang-ky")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bodySai))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.hoTen").exists())
                .andExpect(jsonPath("$.email").exists())
                .andExpect(jsonPath("$.matKhau").exists())
                .andExpect(jsonPath("$.soDienThoai").exists())
                .andExpect(jsonPath("$.du18Tuoi").exists());
    }

    @Test
    void dangNhap_saiMatKhau_tra400BadRequest() throws Exception {
        when(authService.dangNhap(any()))
                .thenThrow(new RuntimeException("Tài khoản hoặc mật khẩu không đúng!"));

        String body = """
                {
                  "dinhDanh": "an@gmail.com",
                  "matKhau": "sai-mat-khau"
                }
                """;

        mockMvc.perform(post("/api/auth/dang-nhap")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Tài khoản hoặc mật khẩu không đúng!"));
    }

    @Test
    void chiTietTour_tonTai_tra200() throws Exception {
        ChiTietTourDTO dto = new ChiTietTourDTO();
        dto.setMaTour(10L);
        dto.setTenTour("Tour Đà Nẵng 3N2Đ");

        when(tourService.getChiTietTour(10L)).thenReturn(dto);

        mockMvc.perform(get("/api/tour/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maTour").value(10))
                .andExpect(jsonPath("$.tenTour").value("Tour Đà Nẵng 3N2Đ"));
    }

    @Test
    void chiTietTour_khongTonTai_tra404() throws Exception {
        when(tourService.getChiTietTour(9999L))
                .thenThrow(new RuntimeException("Không tìm thấy tour với mã: 9999"));

        mockMvc.perform(get("/api/tour/9999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void aiFeeling_tinNhanRong_tra400() throws Exception {
        mockMvc.perform(post("/api/tour/ai-feeling")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\": \"   \"}"))
                .andExpect(status().isBadRequest());
    }
}
