# BÁO CÁO KIỂM THỬ TOÀN BỘ CHỨC NĂNG BACKEND (SPRING BOOT)

- **Dự án**: BookingTour Backend (`iuh.fit:backend:0.0.1-SNAPSHOT`)
- **Thời điểm chạy test**: 2026-11-30 15:53 (UTC+7)
- **Môi trường kiểm thử**:
  - **Java**: JDK 21.0.8 LTS (`C:\Program Files\Java\jdk-21`)
  - **Framework**: Spring Boot `4.1.2`, Hibernate ORM `7.4.13.Final`, Spring Security + JJWT `0.12.6`
  - **Build Tool**: Maven Wrapper (`backend\mvnw.cmd`, Surefire `3.5.6`, JUnit Platform `6.0.3`)
  - **Cơ sở dữ liệu**: MariaDB (`Running` trên `localhost:3306/bookingtour_final`)
- **Bộ test thực thi**:
  - `backend/src/test/java/iuh/fit/backend/BackendApplicationTests.java`
  - `backend/src/test/java/iuh/fit/backend/BackendFullFeatureTests.java` (chạy full `MockMvc` gắn `springSecurityFilterChain`, có `@Transactional` tự rollback dữ liệu test sau mỗi test case để không làm bẩn DB thật)

---

## 1. Tổng kết kết quả kiểm thử

| Hạng mục | Kết quả |
|---|---|
| Biên dịch mã nguồn (`111` file Java + `2` file Test) | **PASS** (0 lỗi) |
| Tổng số test case đã chạy | **9** |
| Thành công (Passed) | **9 / 9 (100%)** |
| Thất bại (Failures) | **0** |
| Lỗi ngoại lệ (Errors) | **0** |
| Bỏ qua (Skipped) | **0** |
| Tổng thời gian chạy Maven Test | **16.455 giây** |
| Trạng thái Build | **BUILD SUCCESS** |

---

## 2. Chi tiết từng kịch bản kiểm thử

| STT | Tên Test Case | API / Chức năng được kiểm thử | Kịch bản & Kiểm chứng | Kết quả |
|---|---|---|---|---|
| 1 | `BackendApplicationTests.contextLoads` | Khởi động Spring Boot & kết nối MariaDB | Nạp 13 JPA Repository, khởi tạo HikariCP kết nối MariaDB, nạp Security Filter Chain | **PASS** |
| 2 | `testHomeApis` | `GET /api/home/banner`, `/featured-tours`, `/latest-reviews`, `/active-deals` | Kiểm tra HTTP `200`, trả về `imageUrl` và danh sách JSON hợp lệ | **PASS** |
| 3 | `testPublicCatalogApis` | `GET /api/tour`, `/tour/{maTour}`, `/loai-tour`, `/khach-san`, `/khuyen-mai`, `/khuyen-mai/active`, `/lich-khoi-hanh`, `/danh-gia/tour/{maTour}` | Kiểm tra phân trang (`content`, `totalPages`), chi tiết tour tồn tại (`200`), tour không tồn tại (`404`), danh sách danh mục | **PASS** |
| 4 | `testRegisterValidationErrors` | `POST /api/auth/dang-ky` (`@Valid`) | Gửi dữ liệu sai (họ tên < 2 ký tự, email sai, mật khẩu < 8 ký tự, SĐT sai, ngày sinh tương lai, CCCD < 9 ký tự) → trả `400` kèm `Map<String, String>` đủ 6 trường lỗi | **PASS** |
| 5 | `testAuthFullLifecycle` | `POST /api/auth/dang-ky`, `/dang-nhap`, `GET /api/auth/me`, `POST /doi-mat-khau`, `/dang-xuat` | Đăng ký thành công (`KHACH_HANG`) → đăng nhập sai pass (`400`) → đăng nhập đúng nhận JWT (`Bearer`) → gọi `/me` lấy đúng profile → đổi mật khẩu (`200`) → đăng xuất (`200`) | **PASS** |
| 6 | `testAdminSecurityRbac` | Spring Security RBAC trên `/api/admin/tours` | Không có token → `401 Unauthorized`; token `KHACH_HANG` → `403 Forbidden`; token `QUAN_TRI_VIEN` → `200 OK` | **PASS** |
| 7 | `testCartSessionFlow` | `GET/POST/PUT/DELETE /api/gio-hang` (`HttpSession`) | Giỏ trống ban đầu → gửi số lượng âm bị `@Valid` chặn (`400`) → thêm 2 NL + 1 TE tính đúng `tongTien = 13.750.000` → cập nhật còn 1 NL (`5.000.000`) → xóa khỏi giỏ thành công | **PASS** |
| 8 | `testAdminFullTourItineraryScheduleAndUpload` | `POST/DELETE /api/admin/upload/image`, CRUD `/api/admin/tours`, CRUD `/api/admin/tours/{id}/lich-trinh` & `/lich-trinh/{id}`, CRUD `/api/admin/lich-khoi-hanh` | Upload ảnh PNG nhận link `/uploads/tours/...` → test `@Valid` tạo Tour (`400`) → tạo/sửa Tour (`201`/`200`) → tạo/xem/sửa/xóa Lịch trình → test `@AssertTrue` (`ngayKetThucHopLe`, `soChoHopLe`) trên Lịch khởi hành (`400`) → tạo/xem/xóa Lịch khởi hành → xóa Tour → xóa file ảnh tạm (`deleted: true`) | **PASS** |
| 9 | `testBookingAndPaymentFlow` | `POST /api/dat-tour`, `GET /api/public/thanh-toan/khoi-tao/{id}`, `/trang-thai/{id}`, `POST /vietqr/gia-lap-thanh-cong/{id}` | Không có JWT bị `401` → có JWT đặt tour thành công (`thanhTien = 5.000.000`) → tạo link QR VietQR (`img.vietqr.io`) & link VNPay (`vnpayment.vn`) → kiểm tra trạng thái `DANG_CHO` → giả lập thanh toán thành công → xác nhận DB cập nhật sang `DA_THANH_TOAN` | **PASS** |

---

## 3. Ghi nhận quan trọng phát hiện được trong quá trình chạy test

1. **Ràng buộc Validation chặt ở Entity `NguoiDung`** (`NguoiDung.java`):
   - `hoTen` yêu cầu `^[\\p{L}\\s]+$` (chỉ chữ cái và khoảng trắng, không chứa ký tự đặc biệt hay dấu `_`).
   - `ngaySinh` có `@AssertTrue isDu18Tuoi()` bắt buộc người dùng từ đủ 18 tuổi trở lên.
   - `soDienThoai` bắt buộc 10 số bắt đầu bằng `0` (`^0[0-9]{9}$`) và `unique = true`.
   - `cccdHoChieu` bắt buộc đúng 12 số CCCD hoặc 1 chữ hoa + 7–8 số Hộ chiếu.
2. **Cảnh báo biên dịch nhẹ (không gây lỗi)**:
   - `JwtAuthenticationFilter.java` đang dùng `org.springframework.lang.NonNull` (đánh dấu deprecated ở Spring Boot 4 / Spring Framework 7). Có thể giữ nguyên hoặc chuyển sang `org.jspecify.annotations.NonNull` sau này.
3. **Đồng bộ `target/classes`**:
   - Quá trình chạy `mvnw test` đã biên dịch mới toàn bộ **111 file nguồn** vào `backend/target/classes`. Từ giờ khi bạn chạy lại Backend, lỗi `405 Method Not Allowed` trước đó sẽ không còn.

---

## 4. Lệnh chạy lại bộ test bất cứ lúc nào

Chạy tại thư mục gốc dự án (`BookingTour_Code`):
```powershell
.\backend\mvnw.cmd -f backend\pom.xml test
```
Báo cáo chi tiết từng class test do Maven Surefire sinh ra nằm tại: `backend/target/surefire-reports/`.
