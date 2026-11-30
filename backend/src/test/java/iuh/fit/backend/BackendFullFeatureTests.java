package iuh.fit.backend;

import com.jayway.jsonpath.JsonPath;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.security.JwtService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import jakarta.servlet.Filter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@TestPropertySource(properties = "app.imgbb.api-key=")
@Transactional
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class BackendFullFeatureTests {

    @Autowired private WebApplicationContext context;
    @Autowired private Filter springSecurityFilterChain;
    @Autowired private JwtService jwtService;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private NguoiDungRepository nguoiDungRepository;
    @Autowired private LoaiTourRepository loaiTourRepository;
    @Autowired private KhachSanRepository khachSanRepository;
    @Autowired private TourRepository tourRepository;
    @Autowired private LichKhoiHanhRepository lichKhoiHanhRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        // Spring Security filter chain được kích hoạt đầy đủ khi test
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .addFilters(springSecurityFilterChain)
                .build();
    }

    private String createTestUserAndToken(String email, String phone, VaiTro vaiTro) {
        NguoiDung nd = new NguoiDung();
        nd.setHoTen("Nguyen Van Test");
        nd.setEmail(email);
        nd.setSoDienThoai(phone);
        nd.setMatKhau(passwordEncoder.encode("Test@12345"));
        nd.setNgaySinh(LocalDate.of(1995, 5, 15));
        nd.setCccdHoChieu("012345678901");
        nd.setVaiTro(vaiTro);
        nd.setTrangThai(true);
        nd.setNgayTao(LocalDate.now());
        nd = nguoiDungRepository.save(nd);

        String authority = (vaiTro == VaiTro.QUAN_TRI_VIEN) ? "ROLE_QUAN_TRI_VIEN" : "ROLE_KHACH_HANG";
        return jwtService.generateToken(nd.getEmail(), nd.getMaNguoiDung(), authority);
    }

    private LoaiTour ensureLoaiTour() {
        List<LoaiTour> all = loaiTourRepository.findAll();
        if (!all.isEmpty()) return all.get(0);
        LoaiTour lt = new LoaiTour();
        lt.setTenLoai("Tour Test");
        lt.setMoTa("Mô tả loại tour test");
        return loaiTourRepository.save(lt);
    }

    private KhachSan ensureKhachSan() {
        List<KhachSan> all = khachSanRepository.findAll();
        if (!all.isEmpty()) return all.get(0);
        KhachSan ks = new KhachSan();
        ks.setTenKhachSan("Khách sạn Test 4*");
        ks.setDiaChi("123 Đường Test, Đà Nẵng");
        ks.setHangSao(4);
        ks.setSoDienThoai("0901234567");
        return khachSanRepository.save(ks);
    }

    private LichKhoiHanh createSampleTourAndSchedule() {
        LoaiTour lt = ensureLoaiTour();
        KhachSan ks = ensureKhachSan();

        Tour t = new Tour();
        t.setTenTour("Tour Kiểm Thử Đà Nẵng Hội An");
        t.setDiemDen("Đà Nẵng");
        t.setMoTa("Mô tả tour kiểm thử");
        t.setThoiLuong("3 ngày 2 đêm");
        t.setPhuongTien("Máy bay");
        t.setTieuChuanLuuTru("Khách sạn 4 sao");
        t.setGiaNguoiLon(new BigDecimal("5000000"));
        t.setGiaTreEm(new BigDecimal("3750000"));
        t.setGiaEmBe(new BigDecimal("1250000"));
        t.setPhongCach("Khám phá");
        t.setMucDoVanDong(3);
        t.setHinhAnhChinh("https://example.com/danang.jpg");
        t.setTrangThai(TrangThaiTour.HOAT_DONG);
        t.setLoaiTour(lt);
        t = tourRepository.save(t);

        LichKhoiHanh lkh = new LichKhoiHanh();
        lkh.setTour(t);
        lkh.setKhachSan(ks);
        lkh.setNgayKhoiHanh(LocalDateTime.now().plusDays(15));
        lkh.setNgayKetThuc(LocalDateTime.now().plusDays(18));
        lkh.setSoChoToiDa(20);
        lkh.setSoChoConLai(15);
        lkh.setTrangThai(TrangThaiLichKhoiHanh.DANG_MO_BAN);
        return lichKhoiHanhRepository.save(lkh);
    }

    // 1. HOME & PUBLIC APIS
    @Test
    @Order(1)
    @DisplayName("1. Public Home APIs (banner, featured-tours, latest-reviews, active-deals)")
    void testHomeApis() throws Exception {
        mockMvc.perform(get("/api/home/banner"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imageUrl", notNullValue()));

        mockMvc.perform(get("/api/home/featured-tours"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)));

        mockMvc.perform(get("/api/home/latest-reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)));

        mockMvc.perform(get("/api/home/active-deals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)));
    }

    @Test
    @Order(2)
    @DisplayName("2. Public Tour, Loại Tour, Khách sạn, Khuyến mãi, Lịch KH, Đánh giá")
    void testPublicCatalogApis() throws Exception {
        LichKhoiHanh lkh = createSampleTourAndSchedule();
        Long maTour = lkh.getTour().getMaTour();

        mockMvc.perform(get("/api/tour").param("trang", "0").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", isA(List.class)))
                .andExpect(jsonPath("$.totalPages", greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/tour/" + maTour))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maTour", is(maTour.intValue())))
                .andExpect(jsonPath("$.tenTour", is("Tour Kiểm Thử Đà Nẵng Hội An")));

        mockMvc.perform(get("/api/tour/9999999"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/loai-tour"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        mockMvc.perform(get("/api/khach-san"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        mockMvc.perform(get("/api/khuyen-mai"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", isA(List.class)));

        mockMvc.perform(get("/api/khuyen-mai/active"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/lich-khoi-hanh").param("maTour", maTour.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        mockMvc.perform(get("/api/danh-gia/tour/" + maTour))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)));
    }

    // 2. AUTH & @VALID & JWT
    @Test
    @Order(3)
    @DisplayName("3. Auth: Đăng ký lỗi @Valid trả Map lỗi từng trường")
    void testRegisterValidationErrors() throws Exception {
        String invalidBody = """
                {
                  "hoTen": "A",
                  "email": "khong-phai-email",
                  "matKhau": "123",
                  "soDienThoai": "12345",
                  "ngaySinh": "2099-01-01",
                  "cccdHoChieu": "123"
                }
                """;
        mockMvc.perform(post("/api/auth/dang-ky")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.hoTen", notNullValue()))
                .andExpect(jsonPath("$.email", notNullValue()))
                .andExpect(jsonPath("$.matKhau", notNullValue()))
                .andExpect(jsonPath("$.soDienThoai", notNullValue()))
                .andExpect(jsonPath("$.ngaySinh", notNullValue()))
                .andExpect(jsonPath("$.cccdHoChieu", notNullValue()));
    }

    @Test
    @Order(4)
    @DisplayName("4. Auth: Đăng ký -> Đăng nhập -> /me -> Đổi mật khẩu -> Đăng xuất")
    void testAuthFullLifecycle() throws Exception {
        String registerBody = """
                {
                  "hoTen": "Nguyen Kiem Thu",
                  "email": "autotest_user_9988@example.com",
                  "matKhau": "MatKhau@123",
                  "soDienThoai": "0987009988",
                  "ngaySinh": "1998-06-15",
                  "cccdHoChieu": "079098001234"
                }
                """;
        mockMvc.perform(post("/api/auth/dang-ky")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("autotest_user_9988@example.com")))
                .andExpect(jsonPath("$.vaiTro", is("KHACH_HANG")));

        // Đăng nhập sai mật khẩu
        mockMvc.perform(post("/api/auth/dang-nhap")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dinhDanh\":\"autotest_user_9988@example.com\",\"matKhau\":\"SaiPass123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("không đúng")));

        // Đăng nhập đúng
        MvcResult loginResult = mockMvc.perform(post("/api/auth/dang-nhap")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dinhDanh\":\"autotest_user_9988@example.com\",\"matKhau\":\"MatKhau@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maTruyCap", notNullValue()))
                .andExpect(jsonPath("$.loaiToken", is("Bearer")))
                .andReturn();

        String token = JsonPath.read(loginResult.getResponse().getContentAsString(), "$.maTruyCap");

        // Lấy thông tin cá nhân (/me)
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("autotest_user_9988@example.com")));

        // Đổi mật khẩu
        mockMvc.perform(post("/api/auth/doi-mat-khau")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"matKhauCu\":\"MatKhau@123\",\"matKhauMoi\":\"NewPass@456\"}"))
                .andExpect(status().isOk());

        // Đăng xuất
        mockMvc.perform(post("/api/auth/dang-xuat")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    // 3. SECURITY & RBAC
    @Test
    @Order(5)
    @DisplayName("5. Security: Phân quyền /api/admin/** (401 chưa login, 403 Khách, 200 Admin)")
    void testAdminSecurityRbac() throws Exception {
        // Không có token -> 401
        mockMvc.perform(get("/api/admin/tours"))
                .andExpect(status().isUnauthorized());

        // Token KHACH_HANG -> 403
        String customerToken = createTestUserAndToken("cust_rbac@test.com", "0911111111", VaiTro.KHACH_HANG);
        mockMvc.perform(get("/api/admin/tours")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Token QUAN_TRI_VIEN -> 200
        String adminToken = createTestUserAndToken("admin_rbac@test.com", "0922222222", VaiTro.QUAN_TRI_VIEN);
        mockMvc.perform(get("/api/admin/tours")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", isA(List.class)));
    }

    // 4. GIỎ HÀNG (HttpSession)
    @Test
    @Order(6)
    @DisplayName("6. Giỏ hàng Session: GET -> POST (@Valid & thành công) -> PUT -> DELETE")
    void testCartSessionFlow() throws Exception {
        LichKhoiHanh lkh = createSampleTourAndSchedule();
        MockHttpSession session = new MockHttpSession();

        // Ban đầu trống
        mockMvc.perform(get("/api/gio-hang").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        // Sai @Valid (số lượng âm)
        mockMvc.perform(post("/api/gio-hang").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maLichKhoiHanh\":" + lkh.getMaLichKhoiHanh() + ",\"soLuongNguoiLon\":-1,\"soLuongTreEm\":0,\"soLuongEmBe\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.soLuongNguoiLon", notNullValue()));

        // Thêm vào giỏ hợp lệ
        mockMvc.perform(post("/api/gio-hang").session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maLichKhoiHanh\":" + lkh.getMaLichKhoiHanh() + ",\"soLuongNguoiLon\":2,\"soLuongTreEm\":1,\"soLuongEmBe\":0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].soLuongNguoiLon", is(2)))
                .andExpect(jsonPath("$[0].tongTien", is(13750000)));

        // Cập nhật số lượng
        mockMvc.perform(put("/api/gio-hang/" + lkh.getMaLichKhoiHanh()).session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"soLuongNguoiLon\":1,\"soLuongTreEm\":0,\"soLuongEmBe\":0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].tongTien", is(5000000)));

        // Xóa khỏi giỏ
        mockMvc.perform(delete("/api/gio-hang/" + lkh.getMaLichKhoiHanh()).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    // 5. ADMIN CRUD TOUR + LỊCH TRÌNH + LỊCH KHỞI HÀNH + UPLOAD ẢNH
    @Test
    @Order(7)
    @DisplayName("7. Admin CRUD: Tour + Lịch trình + Lịch khởi hành + @Valid + Upload/Delete ảnh")
    void testAdminFullTourItineraryScheduleAndUpload() throws Exception {
        String adminToken = createTestUserAndToken("admin_crud@test.com", "0933333333", VaiTro.QUAN_TRI_VIEN);
        LoaiTour lt = ensureLoaiTour();
        KhachSan ks = ensureKhachSan();

        // 7.1 Upload ảnh & kiểm tra truy cập /uploads/tours/... & xóa ảnh
        byte[] fakePng = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
        MockMultipartFile file = new MockMultipartFile("file", "test_tour.png", "image/png", fakePng);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/admin/upload/image")
                        .file(file)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.url", containsString("/uploads/tours/")))
                .andReturn();

        String uploadedUrl = JsonPath.read(uploadRes.getResponse().getContentAsString(), "$.url");
        String fileName = JsonPath.read(uploadRes.getResponse().getContentAsString(), "$.fileName");

        // 7.2 Tạo Tour lỗi @Valid
        mockMvc.perform(post("/api/admin/tours")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenTour\":\"Abc\",\"giaNguoiLon\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.tenTour", notNullValue()))
                .andExpect(jsonPath("$.giaNguoiLon", notNullValue()));

        // 7.3 Tạo Tour hợp lệ với link ảnh vừa upload
        String createTourJson = String.format("""
                {
                  "tenTour": "Tour Phú Quốc Biển Xanh 4N3D",
                  "diemDen": "Phú Quốc",
                  "moTa": "Tour nghỉ dưỡng cao cấp",
                  "thoiLuong": "4 ngày 3 đêm",
                  "phuongTien": "Máy bay",
                  "tieuChuanLuuTru": "Resort 5 sao",
                  "giaNguoiLon": 7000000,
                  "giaTreEm": 5250000,
                  "giaEmBe": 1750000,
                  "phongCach": "Nghỉ dưỡng",
                  "mucDoVanDong": 2,
                  "hinhAnhChinh": "%s",
                  "trangThai": "HOAT_DONG",
                  "maLoaiTour": %d
                }
                """, uploadedUrl, lt.getMaLoaiTour());

        MvcResult createTourRes = mockMvc.perform(post("/api/admin/tours")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createTourJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.maTour", notNullValue()))
                .andExpect(jsonPath("$.hinhAnhChinh", is(uploadedUrl)))
                .andReturn();

        Integer maTourInt = JsonPath.read(createTourRes.getResponse().getContentAsString(), "$.maTour");
        Long maTour = maTourInt.longValue();

        // 7.4 Cập nhật Tour
        String updateTourJson = createTourJson.replace("HOAT_DONG", "TAM_NGUNG");
        mockMvc.perform(put("/api/admin/tours/" + maTour)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateTourJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is("TAM_NGUNG")));

        // 7.5 CRUD Lịch trình (Tab 2)
        MvcResult createLtRes = mockMvc.perform(post("/api/admin/tours/" + maTour + "/lich-trinh")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ngayThu\":1,\"tieuDe\":\"Ngày 1: Khởi hành đi Phú Quốc\",\"noiDung\":\"Đón khách tại sân bay\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ngayThu", is(1)))
                .andReturn();

        Integer maLichTrinh = JsonPath.read(createLtRes.getResponse().getContentAsString(), "$.maLichTrinh");

        mockMvc.perform(get("/api/admin/tours/" + maTour + "/lich-trinh")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(put("/api/admin/lich-trinh/" + maLichTrinh)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ngayThu\":1,\"tieuDe\":\"Ngày 1: Đã cập nhật tiêu đề\",\"noiDung\":\"Nội dung mới\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tieuDe", is("Ngày 1: Đã cập nhật tiêu đề")));

        mockMvc.perform(delete("/api/admin/lich-trinh/" + maLichTrinh)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // 7.6 CRUD Lịch khởi hành (Tab 3) + Test @AssertTrue
        String invalidLkhJson = String.format("""
                {
                  "maTour": %d,
                  "maKhachSan": %d,
                  "ngayKhoiHanh": "2027-05-10T08:00:00",
                  "ngayKetThuc": "2027-05-08T08:00:00",
                  "soChoToiDa": 10,
                  "soChoConLai": 15,
                  "trangThai": "DANG_MO_BAN"
                }
                """, maTour, ks.getMaKhachSan());

        mockMvc.perform(post("/api/admin/lich-khoi-hanh")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidLkhJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.ngayKetThucHopLe", notNullValue()))
                .andExpect(jsonPath("$.soChoHopLe", notNullValue()));

        String validLkhJson = String.format("""
                {
                  "maTour": %d,
                  "maKhachSan": %d,
                  "ngayKhoiHanh": "2027-05-10T08:00:00",
                  "ngayKetThuc": "2027-05-14T18:00:00",
                  "soChoToiDa": 20,
                  "soChoConLai": 20,
                  "trangThai": "DANG_MO_BAN"
                }
                """, maTour, ks.getMaKhachSan());

        MvcResult createLkhRes = mockMvc.perform(post("/api/admin/lich-khoi-hanh")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validLkhJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.maLichKhoiHanh", notNullValue()))
                .andReturn();

        Integer maLkh = JsonPath.read(createLkhRes.getResponse().getContentAsString(), "$.maLichKhoiHanh");

        mockMvc.perform(get("/api/admin/lich-khoi-hanh/tour/" + maTour)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(delete("/api/admin/lich-khoi-hanh/" + maLkh)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // 7.7 Xóa Tour & Dọn file ảnh upload tạm
        mockMvc.perform(delete("/api/admin/tours/" + maTour)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/admin/upload/image")
                        .param("url", uploadedUrl)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted", is(true)));

        // Xác nhận fileName đã tạo đúng định dạng
        Assertions.assertTrue(fileName.endsWith(".png"));
    }

    // 6. ĐẶT TOUR & THANH TOÁN (VietQR & VNPay)
    @Test
    @Order(8)
    @DisplayName("8. Đặt tour (JWT) & Thanh toán VietQR / VNPay & Giả lập thành công")
    void testBookingAndPaymentFlow() throws Exception {
        LichKhoiHanh lkh = createSampleTourAndSchedule();
        String customerToken = createTestUserAndToken("buyer@test.com", "0944444444", VaiTro.KHACH_HANG);

        String bookingJson = String.format("""
                {
                  "maLichKH": %d,
                  "danhSachHanhKhach": [
                    {
                      "hoTen": "Trần Văn Khách",
                      "loaiHanhKhach": "NGUOI_LON",
                      "ngaySinh": "1992-01-01",
                      "gioiTinh": "Nam",
                      "cccdHoChieu": "079092001122"
                    }
                  ],
                  "maKhuyenMai": null,
                  "ghiChu": "Test booking",
                  "phuongThucThanhToan": "CHUYEN_KHOAN"
                }
                """, lkh.getMaLichKhoiHanh());

        // Chưa đăng nhập gọi /api/dat-tour -> 401
        mockMvc.perform(post("/api/dat-tour")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson))
                .andExpect(status().isUnauthorized());

        // Đã đăng nhập gọi /api/dat-tour -> 200
        MvcResult bookRes = mockMvc.perform(post("/api/dat-tour")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maDonHang", notNullValue()))
                .andExpect(jsonPath("$.thanhTien", is(5000000)))
                .andReturn();

        Integer maDonHang = JsonPath.read(bookRes.getResponse().getContentAsString(), "$.maDonHang");

        // Khởi tạo thanh toán VietQR
        mockMvc.perform(get("/api/public/thanh-toan/khoi-tao/" + maDonHang).param("phuongThuc", "VIETQR"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phuongThuc", is("VIETQR")))
                .andExpect(jsonPath("$.qrUrl", containsString("img.vietqr.io")));

        // Khởi tạo thanh toán VNPay
        mockMvc.perform(get("/api/public/thanh-toan/khoi-tao/" + maDonHang).param("phuongThuc", "VNPAY"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phuongThuc", is("VNPAY")))
                .andExpect(jsonPath("$.paymentUrl", containsString("vnpayment.vn")));

        // Trạng thái ban đầu DANG_CHO
        mockMvc.perform(get("/api/public/thanh-toan/trang-thai/" + maDonHang))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is("DANG_CHO")));

        // Giả lập thanh toán thành công
        mockMvc.perform(post("/api/public/thanh-toan/vietqr/gia-lap-thanh-cong/" + maDonHang))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is("THANH_CONG")));

        // Kiểm tra lại trạng thái đã đổi sang DA_THANH_TOAN
        mockMvc.perform(get("/api/public/thanh-toan/trang-thai/" + maDonHang))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is("DA_THANH_TOAN")));
    }

    // 9. Admin quản lý tài khoản
    @Test
    @Order(9)
    @DisplayName("9. Admin quản lý tài khoản (Xem, Tìm, Thêm, Sửa, Khóa/Mở khóa, Xóa)")
    void testAdminUserManagement() throws Exception {
        String adminToken = createTestUserAndToken("admin_user_mgr@test.com", "0955555555", VaiTro.QUAN_TRI_VIEN);

        // Xem danh sách tài khoản
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", isA(List.class)));

        // Tìm kiếm > 100 ký tự bị chặn
        String longKeyword = "a".repeat(101);
        mockMvc.perform(get("/api/admin/users")
                        .param("tuKhoa", longKeyword)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("100 ký tự")));

        // Thêm tài khoản bị lỗi validate (chưa đủ 18 tuổi, thiếu trường)
        String invalidUserJson = """
                {
                  "hoTen": "",
                  "email": "sai-email",
                  "matKhau": "123",
                  "soDienThoai": "1234",
                  "ngaySinh": "2018-01-01",
                  "cccdHoChieu": "123",
                  "vaiTro": "KHACH_HANG"
                }
                """;
        mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidUserJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.hoTen", notNullValue()))
                .andExpect(jsonPath("$.email", notNullValue()))
                .andExpect(jsonPath("$.du18Tuoi", notNullValue()));

        // Thêm tài khoản hợp lệ
        String validUserJson = """
                {
                  "hoTen": "Tran Thi Quan Ly",
                  "email": "new_user_admin@test.com",
                  "matKhau": "MatKhau@123",
                  "soDienThoai": "0966666677",
                  "ngaySinh": "1995-05-20",
                  "cccdHoChieu": "079095001122",
                  "vaiTro": "KHACH_HANG"
                }
                """;
        MvcResult createRes = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validUserJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email", is("new_user_admin@test.com")))
                .andExpect(jsonPath("$.trangThai", is(true)))
                .andReturn();

        Integer maUser = JsonPath.read(createRes.getResponse().getContentAsString(), "$.maNguoiDung");

        // Tìm kiếm theo email
        mockMvc.perform(get("/api/admin/users")
                        .param("tuKhoa", "new_user_admin@test.com")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maNguoiDung", is(maUser)));

        // Cập nhật thông tin và đổi vai trò
        String updateUserJson = """
                {
                  "hoTen": "Tran Thi Da Sua",
                  "soDienThoai": "0966666688",
                  "ngaySinh": "1995-05-20",
                  "cccdHoChieu": "079095001122",
                  "vaiTro": "QUAN_TRI_VIEN"
                }
                """;
        mockMvc.perform(put("/api/admin/users/" + maUser)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateUserJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hoTen", is("Tran Thi Da Sua")))
                .andExpect(jsonPath("$.vaiTro", is("QUAN_TRI_VIEN")));

        // Khóa tài khoản
        mockMvc.perform(put("/api/admin/users/" + maUser + "/trang-thai")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is(false)));

        // Mở khóa tài khoản
        mockMvc.perform(put("/api/admin/users/" + maUser + "/trang-thai")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is(true)));

        // Xóa tài khoản chưa có đơn hàng
        mockMvc.perform(delete("/api/admin/users/" + maUser)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    // 10. Admin quản lý đơn đặt tour
    @Test
    @Order(10)
    @DisplayName("10. Admin quản lý đơn đặt tour (Xem, Chi tiết, Hủy hoàn chỗ, VietQR và Xác nhận hoàn tiền)")
    void testAdminOrderManagement() throws Exception {
        LichKhoiHanh lkh = createSampleTourAndSchedule();
        int initialSeats = lkh.getSoChoConLai();
        String adminToken = createTestUserAndToken("admin_order_mgr@test.com", "0977777777", VaiTro.QUAN_TRI_VIEN);
        String customerToken = createTestUserAndToken("order_buyer@test.com", "0977777788", VaiTro.KHACH_HANG);

        // Tạo đơn hàng mới qua API đặt tour
        String bookingJson = String.format("""
                {
                  "maLichKH": %d,
                  "danhSachHanhKhach": [
                    {
                      "hoTen": "Nguyen Van Hanh Khach",
                      "loaiHanhKhach": "NGUOI_LON",
                      "ngaySinh": "1993-04-10",
                      "gioiTinh": "Nam",
                      "cccdHoChieu": "079093001122"
                    }
                  ],
                  "maKhuyenMai": null,
                  "ghiChu": "Test order admin",
                  "phuongThucThanhToan": "CHUYEN_KHOAN"
                }
                """, lkh.getMaLichKhoiHanh());

        MvcResult bookRes = mockMvc.perform(post("/api/dat-tour")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson))
                .andExpect(status().isOk())
                .andReturn();

        Integer maDonHang = JsonPath.read(bookRes.getResponse().getContentAsString(), "$.maDonHang");
        LichKhoiHanh afterBook = lichKhoiHanhRepository.findById(lkh.getMaLichKhoiHanh()).orElseThrow();
        Assertions.assertEquals(initialSeats - 1, afterBook.getSoChoConLai());

        // Tìm kiếm đơn theo SĐT khách hàng
        mockMvc.perform(get("/api/admin/don-hang")
                        .param("tuKhoa", "0977777788")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maDonHang", is(maDonHang)));

        // Xem chi tiết đơn hàng
        mockMvc.perform(get("/api/admin/don-hang/" + maDonHang)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maDonHang", is(maDonHang)))
                .andExpect(jsonPath("$.coTheHuy", is(true)))
                .andExpect(jsonPath("$.chiTietDonHangs[0].hanhKhachs[0].hoTen", is("Nguyen Van Hanh Khach")));

        // Hủy miễn phí phạt nhưng thiếu thông tin ngân hàng -> trả về 400
        String invalidCancelJson = """
                {
                  "lyDoHuy": "Sự cố thời tiết",
                  "mienPhiPhat": true,
                  "nganHangHoanTien": "",
                  "tenChuTaiKhoan": "",
                  "soTaiKhoanHoanTien": ""
                }
                """;
        mockMvc.perform(put("/api/admin/don-hang/" + maDonHang + "/huy")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidCancelJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nganHangHoanTien", notNullValue()))
                .andExpect(jsonPath("$.tenChuTaiKhoan", notNullValue()))
                .andExpect(jsonPath("$.soTaiKhoanHoanTien", notNullValue()));

        // Hủy đơn hợp lệ (miễn phí phạt + đầy đủ ngân hàng) -> hoàn chỗ và tạo QR hoàn tiền
        String validCancelJson = """
                {
                  "lyDoHuy": "Hủy do sự cố thời tiết từ phía công ty",
                  "mienPhiPhat": true,
                  "nganHangHoanTien": "VCB",
                  "tenChuTaiKhoan": "NGUYEN VAN A",
                  "soTaiKhoanHoanTien": "1029384756"
                }
                """;
        mockMvc.perform(put("/api/admin/don-hang/" + maDonHang + "/huy")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validCancelJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is("DA_HUY")))
                .andExpect(jsonPath("$.tienPhatHuy", is(0)))
                .andExpect(jsonPath("$.daHoanTien", is(false)))
                .andExpect(jsonPath("$.canHoanTien", is(true)))
                .andExpect(jsonPath("$.qrHoanTienUrl", containsString("img.vietqr.io")));

        // Kiểm tra số chỗ đã được hoàn trả về lịch khởi hành
        LichKhoiHanh afterCancel = lichKhoiHanhRepository.findById(lkh.getMaLichKhoiHanh()).orElseThrow();
        Assertions.assertEquals(initialSeats, afterCancel.getSoChoConLai());

        // Hủy lại đơn đã hủy -> trả về 400
        mockMvc.perform(put("/api/admin/don-hang/" + maDonHang + "/huy")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validCancelJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Không thể hủy")));

        // Xác nhận đã hoàn tiền
        mockMvc.perform(put("/api/admin/don-hang/" + maDonHang + "/hoan-tien")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.daHoanTien", is(true)))
                .andExpect(jsonPath("$.canHoanTien", is(false)));
    }

    // 11. Admin quản lý khuyến mãi
    @Test
    @Order(11)
    @DisplayName("11. Admin quản lý khuyến mãi (Xem, Thêm, Validate, Sửa, Bật/Tắt, Xóa)")
    void testAdminPromotionManagement() throws Exception {
        String adminToken = createTestUserAndToken("admin_promo_mgr@test.com", "0988888888", VaiTro.QUAN_TRI_VIEN);

        // Thêm khuyến mãi lỗi validate (phần trăm > 100, ngày kết thúc trước ngày bắt đầu)
        String invalidPromo = """
                {
                  "tenChuongTrinh": "KM",
                  "loaiGiamGia": "PHAN_TRAM",
                  "giaTriGiam": 150,
                  "ngayBatDau": "2027-06-10T00:00:00",
                  "ngayKetThuc": "2027-06-01T00:00:00",
                  "soLuongToiDa": 0
                }
                """;
        mockMvc.perform(post("/api/admin/khuyen-mai")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPromo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.tenChuongTrinh", notNullValue()))
                .andExpect(jsonPath("$.giaTriGiamHopLe", notNullValue()))
                .andExpect(jsonPath("$.ngayKetThucHopLe", notNullValue()));

        // Thêm khuyến mãi hợp lệ
        String validPromo = """
                {
                  "tenChuongTrinh": "Uu dai he ruc ro 2027",
                  "moTa": "Giam 15% cho tour mua he",
                  "loaiGiamGia": "PHAN_TRAM",
                  "giaTriGiam": 15,
                  "giamToiDa": 1000000,
                  "ngayBatDau": "2027-06-01T00:00:00",
                  "ngayKetThuc": "2027-08-31T23:59:59",
                  "soLuongToiDa": 50,
                  "trangThai": true
                }
                """;
        MvcResult createRes = mockMvc.perform(post("/api/admin/khuyen-mai")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validPromo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.loaiGiamGia", is("PHAN_TRAM")))
                .andExpect(jsonPath("$.trangThai", is(true)))
                .andReturn();

        Integer maKM = JsonPath.read(createRes.getResponse().getContentAsString(), "$.maKhuyenMai");

        // Tìm kiếm theo từ khóa
        mockMvc.perform(get("/api/admin/khuyen-mai")
                        .param("tuKhoa", "Uu dai he ruc ro")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maKhuyenMai", is(maKM)));

        // Cập nhật khuyến mãi
        String updatePromo = """
                {
                  "tenChuongTrinh": "Uu dai he cap nhat 2027",
                  "moTa": "Giam 500k",
                  "loaiGiamGia": "SO_TIEN_CO_DINH",
                  "giaTriGiam": 500000,
                  "ngayBatDau": "2027-06-01T00:00:00",
                  "ngayKetThuc": "2027-09-30T23:59:59",
                  "soLuongToiDa": 80,
                  "trangThai": true
                }
                """;
        mockMvc.perform(put("/api/admin/khuyen-mai/" + maKM)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePromo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loaiGiamGia", is("SO_TIEN_CO_DINH")))
                .andExpect(jsonPath("$.tenChuongTrinh", is("Uu dai he cap nhat 2027")));

        // Tắt trạng thái
        mockMvc.perform(put("/api/admin/khuyen-mai/" + maKM + "/trang-thai")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trangThai", is(false)));

        // Xóa khuyến mãi chưa dùng
        mockMvc.perform(delete("/api/admin/khuyen-mai/" + maKM)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
