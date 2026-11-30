# TÀI LIỆU LUỒNG HOẠT ĐỘNG: ĐĂNG KÝ, ĐĂNG NHẬP, PHÂN QUYỀN & JWT

Tài liệu này giải thích chi tiết toàn bộ cơ chế **Đăng ký, Đăng nhập, Lưu trữ JWT, Xác thực Request, Phân quyền và Đăng xuất** theo đúng code thực tế của dự án, kèm **Bộ câu hỏi vấn đáp thường gặp của giáo viên**.

---

## 1. Sơ đồ tổng quan luồng Đăng nhập & Xác thực JWT

```mermaid
sequenceDiagram
    participant U as Người dùng (Header.jsx)
    participant CTX as AuthContext.jsx
    participant API as authApi.js / axiosClient.js
    participant LS as localStorage
    participant FLT as JwtAuthenticationFilter
    participant CTRL as AuthController / AdminController
    participant SVC as AuthServiceImpl + JwtService
    participant DB as MariaDB (NguoiDung)

    Note over U,DB: 1. LUỒNG ĐĂNG NHẬP
    U->>CTX: Nhập dinhDanh + matKhau, gọi login()
    CTX->>API: POST /api/auth/dang-nhap
    API->>CTRL: AuthController.dangNhap(@Valid)
    CTRL->>SVC: AuthServiceImpl.dangNhap()
    SVC->>DB: CustomUserDetailsService tìm theo Email hoặc SĐT
    SVC->>SVC: BCrypt so sánh mật khẩu -> JwtService tạo JWT (hạn 24h)
    SVC-->>API: 200 OK { maTruyCap, loaiToken: "Bearer", thoiGianHetHan: 86400, nguoiDung }
    API-->>CTX: Trả dữ liệu đăng nhập
    CTX->>LS: Lưu maTruyCap vào localStorage ("wwwtravel_access_token")
    CTX-->>U: Cập nhật user, đóng Modal (nếu ADMIN -> chuyển /admin)

    Note over U,DB: 2. LUỒNG GỌI API CẦN ĐĂNG NHẬP (VD: /api/auth/me hoặc /api/admin/tours)
    API->>LS: Đọc token từ localStorage
    API->>FLT: Gửi request kèm header "Authorization: Bearer <JWT>"
    FLT->>SVC: JwtService giải mã email & kiểm tra chữ ký + hạn token
    FLT->>DB: Load UserPrincipal (ROLE_KHACH_HANG / ROLE_QUAN_TRI_VIEN)
    FLT->>FLT: Lưu Authentication vào SecurityContextHolder
    FLT->>CTRL: SecurityConfig kiểm tra quyền -> cho phép vào Controller
```

---

## 2. Bản đồ các file liên quan & Nhiệm vụ

### A. Phía Backend (`backend/src/main/java/iuh/fit/backend/`)
| File | Nhiệm vụ |
|---|---|
| `resources/application.properties` | Cấu hình khóa bí mật `app.jwt.secret` (Base64) và thời hạn `app.jwt.expiration-ms=86400000` (24 giờ) |
| `config/SecurityConfig.java` | Cấu hình Spring Security: tắt CSRF, bật CORS, `STATELESS`, `BCryptPasswordEncoder(10)`, `DaoAuthenticationProvider`, luật phân quyền URL và chèn `JwtAuthenticationFilter` |
| `security/JwtService.java` | Tạo JWT (`generateToken`), giải mã claims (`extractUsername`, `extractMaNguoiDung`, `extractExpiration`), kiểm tra token hợp lệ (`isTokenValid`) |
| `security/JwtAuthenticationFilter.java` | Bộ lọc chạy **1 lần cho mỗi request** (`OncePerRequestFilter`): đọc header `Authorization: Bearer ...`, xác thực JWT, nạp `UserPrincipal` vào `SecurityContextHolder` |
| `security/CustomUserDetailsService.java` | Tìm tài khoản trong DB bằng **Email trước, không thấy thì tìm bằng SĐT**, gói thành `UserPrincipal` |
| `security/UserPrincipal.java` | Lớp `UserDetails` chứa `maNguoiDung`, `email`, `matKhau`, `authority` (`ROLE_KHACH_HANG` / `ROLE_QUAN_TRI_VIEN`), `trangThai` (active/locked) |
| `security/SecurityUtils.java` | Hàm tiện ích `getCurrentUser()` / `getCurrentUserId()` lấy ID người dùng đang đăng nhập từ `SecurityContextHolder` |
| `security/JwtAuthenticationEntryPoint.java` | Khi request chưa đăng nhập gọi vào API cần xác thực → trả HTTP `401` JSON chuẩn |
| `controller/publics/AuthController.java` | 5 API `/api/auth`: `POST /dang-ky`, `POST /dang-nhap`, `GET /me`, `POST /doi-mat-khau`, `POST /dang-xuat` |
| `service/impl/AuthServiceImpl.java` | Xử lý nghiệp vụ đăng ký (check trùng, mã hóa BCrypt), đăng nhập (gọi `AuthenticationManager`, tạo JWT), `/me`, đổi mật khẩu |
| `dto/request/DangKyRequest.java`, `DangNhapRequest.java`, `DoiMatKhauRequest.java` | DTO nhận request có gắn `@Valid` (`@NotBlank`, `@Email`, `@Size`, `@Pattern`, `@Past`) |
| `dto/response/DangNhapResponse.java`, `NguoiDungDTO.java` | DTO trả về cho Frontend (**không bao giờ trả `matKhau`** ra ngoài) |

### B. Phía Frontend Web (`frontend/src/`)
| File | Nhiệm vụ |
|---|---|
| `api/auth/authApi.js` | Khai báo `AUTH_TOKEN_KEY = 'wwwtravel_access_token'` và gọi `fetch()` tới 4 API `/dang-nhap`, `/dang-ky`, `/me`, `/dang-xuat` |
| `api/axiosClient.js` | Request Interceptor tự động lấy `wwwtravel_access_token` trong `localStorage` gắn vào `Authorization: Bearer <token>` cho các API khác (như `/api/admin/**`) |
| `context/AuthContext.jsx` | Quản lý trạng thái đăng nhập toàn app (`user`, `token`, `isAuthenticated`, `isAdmin`, `loadingSession`), cung cấp `login()`, `register()`, `logout()` và tự gọi `/me` khi F5 |
| `components/layout/Header.jsx` | Chứa Modal Đăng nhập / Đăng ký, kiểm tra form phía client, hiển thị lời chào `Xin chào, {user.hoTen}`, link `Quản trị` (nếu là Admin) và nút `Đăng xuất` |
| `App.jsx` (`AdminRouteGuard`) | Chặn truy cập giao diện `/admin/*` nếu `user.vaiTro !== 'QUAN_TRI_VIEN'` |

---

## 3. Chi tiết từng luồng hoạt động

### 3.1. Luồng Đăng ký (`POST /api/auth/dang-ky`)
1. **Frontend (`Header.jsx` → `handleRegisterSubmit`)**:
   - Kiểm tra client: đủ 6 trường (`hoTen`, `email`, `soDienThoai`, `ngaySinh`, `cccdHoChieu`, `matKhau`), `matKhau.length >= 8`, khớp mật khẩu nhập lại.
   - Gọi `register(payload)` (`AuthContext.jsx`) → `authApi.dangKy(payload)` → gửi `POST http://localhost:8080/api/auth/dang-ky`.
2. **Backend (`AuthController.dangKy` → `AuthServiceImpl.dangKy`)**:
   - `@Valid` kiểm tra `DangKyRequest`: họ tên `2-100` ký tự, email đúng định dạng, mật khẩu `8-100` ký tự, SĐT khớp regex `^(0|\+84)[0-9]{9,10}$`, ngày sinh phải ở quá khứ (`@Past`), CCCD `9-20` ký tự.
   - Kiểm tra trùng `existsByEmail` và `existsBySoDienThoai` trong `NguoiDungRepository` (nếu trùng ném `RuntimeException` → HTTP `400`).
   - Mã hóa mật khẩu bằng **`BCryptPasswordEncoder(10)`**: `passwordEncoder.encode(req.getMatKhau())`.
   - Gán mặc định: `vaiTro = VaiTro.KHACH_HANG`, `trangThai = true`, `ngayTao = LocalDate.now()`.
   - Lưu xuống bảng `NguoiDung`, trả HTTP `200` kèm `NguoiDungDTO` (ẩn mật khẩu).
3. **Frontend nhận kết quả**: Xóa trắng form đăng ký, tự điền sẵn email vừa đăng ký sang tab **Đăng nhập** và hiện thông báo *"Đăng ký thành công! Bạn có thể đăng nhập ngay."*

---

### 3.2. Luồng Đăng nhập (`POST /api/auth/dang-nhap`)
1. **Frontend (`Header.jsx` → `handleLoginSubmit`)**:
   - Gọi `login(loginEmail.trim(), loginPassword)` trong `AuthContext.jsx` → `authApi.dangNhap({ dinhDanh, matKhau })`.
2. **Backend (`AuthController.dangNhap` → `AuthServiceImpl.dangNhap`)**:
   - Gọi `authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(dinhDanh, matKhau))`.
   - **Spring Security tự động làm 3 việc bên dưới**:
     1. `DaoAuthenticationProvider` gọi `CustomUserDetailsService.loadUserByUsername(dinhDanh)` → tìm trong DB theo **Email** hoặc **SĐT** → trả về `UserPrincipal`.
     2. Kiểm tra `isEnabled()` / `isAccountNonLocked()` (dựa trên cột `trangThai`): nếu `false` → ném `DisabledException` → Service trả lỗi *"Tài khoản đã bị khóa. Liên hệ quản trị viên!"*.
     3. Dùng `BCryptPasswordEncoder.matches(matKhauNhap, matKhauTrongDB)` để so sánh → nếu sai → ném `BadCredentialsException` → Service trả lỗi *"Tài khoản hoặc mật khẩu không đúng!"*.
   - Nếu đúng: gọi `jwtService.generateToken(email, maNguoiDung, authority)` tạo chuỗi JWT.
   - Trả HTTP `200` với `DangNhapResponse`:
     ```json
     {
       "maTruyCap": "eyJhbGciOiJIUzM4NCJ9...",
       "loaiToken": "Bearer",
       "thoiGianHetHan": 86400,
       "nguoiDung": { "maNguoiDung": 1, "hoTen": "...", "vaiTro": "QUAN_TRI_VIEN", ... }
     }
     ```
3. **Frontend (`AuthContext.login`)**:
   - Lưu `maTruyCap` vào **`localStorage.setItem('wwwtravel_access_token', accessToken)`**.
   - Lưu `token` và `user` vào React state.
   - Ở `Header.jsx`: đóng modal; nếu `loggedInUser.vaiTro === 'QUAN_TRI_VIEN'` thì tự chuyển trang sang `/admin`.

---

### 3.3. Cấu trúc JWT, Thời gian sống và Nơi lưu trữ
- **Nơi lưu trên Frontend**:
  - **Web (`frontend`)**: Lưu trong **`localStorage`** của trình duyệt dưới key **`wwwtravel_access_token`** (nằm ở DevTools → Application → Local Storage). Ưu điểm là **F5 hay đóng mở lại tab vẫn giữ đăng nhập** cho đến khi hết hạn hoặc bấm Đăng xuất.
  - **Mobile (`frontend_rn`)**: Lưu trong **`AsyncStorage`** dưới key `'token'`.
- **Nơi lưu trên Backend**: **Không lưu ở đâu cả** (`SessionCreationPolicy.STATELESS`). Backend chỉ giữ khóa bí mật `app.jwt.secret` để ký và xác minh chữ ký của token.
- **Thời gian sống của Token**:
  - Cấu hình tại `application.properties`: `app.jwt.expiration-ms=86400000` (mili giây) = **86.400 giây = 24 giờ (1 ngày)**.
  - Quá 24 giờ, `JwtService.isTokenValid()` (hoặc `parseSignedClaims`) sẽ báo hết hạn → `JwtAuthenticationFilter` coi như chưa đăng nhập → gọi API bảo vệ sẽ nhận HTTP `401`.
- **Bên trong JWT chứa những gì (Claims)?**
  - `sub` (Subject): `email` người dùng.
  - `maNguoiDung`: ID người dùng trong DB.
  - `quyen`: `"ROLE_KHACH_HANG"` hoặc `"ROLE_QUAN_TRI_VIEN"`.
  - `iat`: Thời điểm phát hành.
  - `exp`: Thời điểm hết hạn (`iat + 24h`).
  - *Lưu ý*: Payload của JWT chỉ mã hóa Base64Url (ai cũng đọc được nếu giải mã), nên **tuyệt đối không lưu mật khẩu** trong JWT; độ an toàn nằm ở **chữ ký HMAC-SHA** ký bằng `app.jwt.secret` (nếu ai sửa payload sẽ sai chữ ký và bị Backend từ chối ngay).

---

### 3.4. Khôi phục phiên khi F5 (`GET /api/auth/me`) & Đăng xuất (`POST /api/auth/dang-xuat`)
- **Khi người dùng F5 (tải lại trang)**:
  - React state (`user`) bị reset về `null`, nhưng `localStorage` vẫn còn `wwwtravel_access_token`.
  - `AuthProvider` (`AuthContext.jsx`) chạy `useEffect` ngay lúc mount:
    1. Đọc `savedToken` từ `localStorage`.
    2. Nếu có → gọi `GET /api/auth/me` kèm `Authorization: Bearer <savedToken>`.
    3. `JwtAuthenticationFilter` xác thực token → nạp `UserPrincipal` vào `SecurityContextHolder` → `AuthServiceImpl.getCurrentUserInfo()` lấy `SecurityUtils.getCurrentUserId()` truy vấn lại thông tin mới nhất từ DB trả về `NguoiDungDTO`.
    4. Nếu token hợp lệ → set lại `user` (giữ nguyên đăng nhập). Nếu token hết hạn / bị sửa / tài khoản bị khóa → vào `catch`, tự xóa token khỏi `localStorage` và đưa về trạng thái chưa đăng nhập.
    5. Cuối cùng đặt `loadingSession = false` (giúp `AdminRouteGuard` không đá nhầm Admin về `/` trong lúc đang chờ `/me` trả về).
- **Khi người dùng bấm Đăng xuất (`logout`)**:
  - Gọi `POST /api/auth/dang-xuat` (Backend trả `"Đăng xuất thành công!"`).
  - Trong khối `finally`: xóa `localStorage.removeItem('wwwtravel_access_token')` và set `token = null`, `user = null`, sau đó điều hướng về `/`.

---

### 3.5. Phân quyền (Authorization) hoạt động như thế nào?
Dự án bảo vệ ở **2 lớp**:
1. **Lớp giao diện Frontend (`AdminRouteGuard` trong `App.jsx`)**:
   - Đợi `loadingSession === false`.
   - Kiểm tra `if (!user || user.vaiTro !== 'QUAN_TRI_VIEN') return <Navigate to="/" replace />;`.
   - Tác dụng: Ẩn giao diện quản trị với khách hàng thường.
2. **Lớp bảo mật thật sự ở Backend (`SecurityConfig.java`)**:
   - `.requestMatchers("/api/admin/**").hasRole("QUAN_TRI_VIEN")`
   - `.requestMatchers("/api/customer/**").hasAnyRole("KHACH_HANG", "QUAN_TRI_VIEN")`
   - `.anyRequest().authenticated()` (ví dụ `POST /api/dat-tour`).
   - Nếu khách hàng dùng Postman/F12 cố tình gọi `/api/admin/tours`:
     - Không có token hoặc token hết hạn → `JwtAuthenticationEntryPoint` trả **`401 Unauthorized`**.
     - Có token của `KHACH_HANG` → Spring Security kiểm tra thấy chỉ có `ROLE_KHACH_HANG`, không có `ROLE_QUAN_TRI_VIEN` → trả **`403 Forbidden`**.

---

## 4. Bộ câu hỏi vấn đáp thường gặp của giáo viên (Q&A)

**Câu 1: Tại sao nhóm dùng JWT (`STATELESS`) thay vì HTTP Session để đăng nhập?**
> Vì kiến trúc dự án là tách riêng Backend (Spring Boot REST API) với nhiều Frontend (React Web và React Native Mobile). JWT là **stateless** (server không cần lưu phiên trong RAM), dễ dùng chung cho cả Web lẫn Mobile app chỉ bằng cách gắn header `Authorization: Bearer <token>`, không bị phụ thuộc cookie giữa các domain/platform khác nhau.

**Câu 2: Mật khẩu người dùng được lưu trong database như thế nào? Có giải mã ngược lại được không?**
> Mật khẩu được băm bằng thuật toán **BCrypt** (`BCryptPasswordEncoder(10)` trong `SecurityConfig.java`). BCrypt là hàm băm **một chiều** (có salt ngẫu nhiên) nên **không thể giải mã ngược** thành mật khẩu gốc. Khi đăng nhập, Spring Security dùng `passwordEncoder.matches(mật_khẩu_nhập, hash_trong_DB)` để kiểm tra khớp hay không.

**Câu 3: Tại sao trong `SecurityConfig` viết `.hasRole("QUAN_TRI_VIEN")` nhưng trong `UserPrincipal` lại trả về `"ROLE_QUAN_TRI_VIEN"`?**
> Đây là quy ước của Spring Security: hàm `hasRole("X")` tự động nối tiền tố `"ROLE_"` vào trước để so sánh với `GrantedAuthority` trong `UserDetails`. Vì vậy `UserPrincipal` phải cấp quyền `"ROLE_QUAN_TRI_VIEN"` thì `hasRole("QUAN_TRI_VIEN")` mới khớp.

**Câu 4: Khi gọi API `/api/auth/me` hay `/api/dat-tour`, làm sao Backend biết ai đang gọi mà Frontend không cần gửi `maNguoiDung` trong body?**
> Frontend chỉ gửi JWT trong header `Authorization: Bearer <token>`. Trước khi vào Controller, `JwtAuthenticationFilter` đã xác minh chữ ký JWT, đọc `email` từ `subject`, tải `UserPrincipal` từ DB và lưu vào `SecurityContextHolder`. Bên trong Service chỉ cần gọi `SecurityUtils.getCurrentUserId()` để lấy `maNguoiDung` an toàn — tránh việc hacker tự sửa `maNguoiDung` trong JSON để giả mạo người khác.

**Câu 5: Nếu người dùng lấy JWT của `KHACH_HANG`, giải mã Base64 rồi tự sửa `"quyen": "ROLE_QUAN_TRI_VIEN"` gửi lên server thì có vào được trang Admin không?**
> **Không.** Vì JWT gồm 3 phần `Header.Payload.Signature`. Phần `Signature` được ký bằng khóa bí mật `app.jwt.secret` chỉ server biết. Nếu sửa bất kỳ ký tự nào trong `Payload`, khi `JwtService` gọi `Jwts.parser().verifyWith(getChuKyKhoa()).parseSignedClaims(token)` sẽ phát hiện sai chữ ký (`SignatureException`) và từ chối ngay. Ngoài ra, `JwtAuthenticationFilter` còn load lại quyền thực tế từ DB qua `CustomUserDetailsService`.

**Câu 6: Nếu tài khoản bị Admin khóa (`trangThai = false`) trong lúc người dùng vẫn đang giữ JWT còn hạn thì sao?**
> Vì ở mỗi request, `JwtAuthenticationFilter` gọi lại `userDetailsService.loadUserByUsername(email)` đọc trạng thái mới nhất từ DB. Tuy nhiên ở hàm `doFilterInternal` hiện tại mới chỉ check `isTokenValid`, còn khi đăng nhập lại (`authenticationManager.authenticate`) thì `UserPrincipal.isEnabled()` trả về `false` nên Spring Security sẽ chặn ngay và báo *"Tài khoản đã bị khóa"*.

**Câu 7: Lưu JWT trong `localStorage` có ưu và nhược điểm gì?**
> - **Ưu điểm**: Dễ cài đặt cho SPA (React), giữ được trạng thái đăng nhập sau khi F5 hoặc đóng mở tab, dễ gắn vào header `Authorization` qua Axios interceptor.
> - **Nhược điểm**: Nếu website bị lỗ hổng **XSS** (chèn mã JavaScript độc hại), script có thể đọc `localStorage` để lấy token. Để an toàn hơn trong thực tế có thể kết hợp `HttpOnly Cookie` + `Refresh Token` (Access Token thời hạn ngắn 15–30 phút).

**Câu 8: Tại sao trong `AuthController`, API `/dang-xuat` không làm gì trên server?**
> Vì hệ thống đang dùng JWT **stateless**, server không lưu danh sách phiên đăng nhập nên không có session để xóa. Việc đăng xuất thực hiện ở Frontend bằng cách xóa token khỏi `localStorage` và xóa state `user`. *(Nếu cần thu hồi token ngay lập tức phía server trước khi hết 24h, có thể mở rộng thêm cơ chế Token Blacklist bằng Redis hoặc DB).*

**Câu 9: Khi F5 lại trang `/admin/tours`, tại sao không bị đá về trang chủ ngay lập tức dù `user` lúc đầu là `null`?**
> Vì trong `AuthContext.jsx` có biến `loadingSession` khởi tạo là `true`. Khi F5, `AdminRouteGuard` trong `App.jsx` thấy `loadingSession === true` sẽ hiển thị *"Đang kiểm tra phiên đăng nhập..."* và **chờ** `GET /api/auth/me` chạy xong, set lại `user` rồi mới kiểm tra `user.vaiTro === 'QUAN_TRI_VIEN'`.
