# BookingTour (WWWTravel) — Đồ án Đặt Tour Du Lịch

Repository này chứa code cho 2 môn học dùng chung Backend và Database:
- **`backend/`**: Phần Backend (Spring Boot + MariaDB) dùng chung.
- **`frontend/`**: Giao diện **Web (React + Vite)** — cho môn **Lập trình WWW (Java)**.
- **`frontend_rn/`**: Giao diện **App Mobile (React Native + Expo)** — cho môn **Lập trình Thiết bị Di động**.

---

## 1. Các chức năng nhóm đã làm

### Bên Khách hàng
- **Xem & tìm kiếm tour:** Trang chủ, danh sách tour có phân trang, lọc theo loại tour, điểm đến, phong cách, lọc khoảng giá 2 đầu, sắp xếp theo giá/mới nhất; có hộp **gợi ý tìm kiếm** khi gõ (`GET /api/tim-kiem/goi-y`).
- **Tài khoản (JWT):** Đăng ký (có kiểm tra dữ liệu đầu vào, đủ 18 tuổi, không trùng email/SĐT), đăng nhập bằng Email hoặc SĐT, xem/cập nhật thông tin cá nhân, đổi mật khẩu.
- **Giỏ hàng (`HttpSession`):** Khách chưa đăng nhập vẫn thêm, sửa số lượng và xóa tour trong giỏ được; giá và số chỗ trống luôn kiểm tra lại từ Database.
- **Đặt tour & Thanh toán:**
  - Khi đặt tour có khóa dòng lịch khởi hành (`SELECT ... FOR UPDATE`) để tránh 2 người đặt trùng chỗ cuối, lưu cùng lúc trong `@Transactional` (4 bảng: `DonHang`, `ChiTietDonHang`, `HanhKhach`, `ThanhToan`).
  - Khách có từ 3 đơn đã xác nhận trở lên tự động giảm thêm **3%**, hỗ trợ áp mã khuyến mãi (giảm theo % hoặc số tiền).
  - Thanh toán qua **VietQR** (nhận tiền thật tự động qua SePay Webhook, có thêm nút giả lập Demo để test nhanh) và **VNPay Sandbox** (ký HMAC-SHA512), cho phép đổi qua lại giữa VietQR và VNPay.
  - Đơn chờ thanh toán quá **15 phút** sẽ tự động hủy (`TuDongHuyDonQuaHanService`) và cộng trả lại chỗ trống + lượt khuyến mãi.
- **Quản lý đơn hàng của tôi:** Xem chi tiết/hóa đơn, thanh toán lại đơn đang chờ, hủy đơn (tính phí hủy theo số ngày trước khởi hành), đổi lịch khởi hành, gửi và xem/sửa đánh giá tour.
- **Trợ lý AI (Spring AI + Gemini):**
  - **Bong bóng chat AI:** Tư vấn tour, trả lời chính sách hủy/đổi/thanh toán, hỏi khuyến mãi dựa trên dữ liệu thật trong DB và file `chinh-sach-du-lich.txt` (tìm bằng TF-IDF + Cosine). Nếu Gemini bị chậm quá 12 giây hoặc mất mạng thì tự trả lời dự phòng từ dữ liệu thật.
  - **Gợi ý theo cảm xúc (`/insight` trên Web):** Nhập mong muốn/tâm trạng để AI gợi ý tour phù hợp.

### Bên Quản trị viên (`QUAN_TRI_VIEN`)
- **Tổng quan (Dashboard):** Thống kê doanh thu theo năm và 12 tháng, số lượng đơn theo trạng thái, top 5 tour doanh thu cao, đơn đặt gần đây.
- **Quản lý Tour:** Thêm/sửa/xóa tour, quản lý lịch trình theo ngày, lịch khởi hành (chọn khách sạn có ô tìm kiếm), upload ảnh lên ImgBB (nếu lỗi mạng tự lưu về thư mục `uploads/tours/`).
- **Quản lý Đơn hàng:** Tìm kiếm, lọc trạng thái, xem chi tiết, hủy đơn, tạo mã QR hoàn tiền và xác nhận hoàn tiền.
- **Quản lý Khuyến mãi & Tài khoản:** Thêm/sửa/xóa, bật/tắt mã khuyến mãi, khóa/mở khóa tài khoản, phân quyền.
- **Tự động cập nhật lịch khởi hành:** Cứ mỗi 1 phút chạy ngầm kiểm tra ngày hiện tại để tự chuyển lịch sang `DANG_DIEN_RA` hoặc `HOAN_THANH`.

---

## 2. Công nghệ sử dụng

- **Backend:** Java 21, Spring Boot 4.1.2, Spring Security (JWT + BCrypt), Spring Data JPA, Spring AI 2.0.1 (Google Gemini), MariaDB.
- **Frontend Web (`frontend/`):** React 19, Vite 8, React Router 7, TanStack Query 5, Axios.
- **Frontend Mobile (`frontend_rn/`):** React Native, Expo, TypeScript, React Navigation, TanStack Query 5, AsyncStorage.

---

## 3. Cấu trúc thư mục chính

```text
BookingTour_Code/
├── backend/                     # Backend Spring Boot (port 8080)
│   ├── sql/
│   │   ├── taobang.sql          # Script tạo bảng
│   │   ├── insert-demo.sql      # Dữ liệu mẫu ít
│   │   └── test-nhieuDL.sql     # Dữ liệu mẫu đầy đủ
│   └── src/
│       ├── main/java/iuh/fit/backend/
│       │   ├── config/          # SecurityConfig, WebConfig
│       │   ├── controller/      # auth, admin, customer, publics, ai
│       │   ├── dto/             # request & response
│       │   ├── entity/          # Các bảng JPA
│       │   ├── exception/       # GlobalExceptionHandler
│       │   ├── repository/      # Các JPA Repository
│       │   ├── security/        # JWT & Spring Security
│       │   └── service/         # Xử lý nghiệp vụ, AI (ai/), chạy tự động (tudong/)
│       ├── main/resources/
│       │   ├── application.properties
│       │   └── chinh-sach-du-lich.txt
│       └── test/                # Unit Test / Integration Test
├── frontend/                    # Web React + Vite (port 5173) - Môn WWW
├── frontend_rn/                 # App React Native (port 8081) - Môn Di động
└── README.md
```

---

## 4. Yêu cầu cài đặt trước

- **JDK 21** trở lên
- **MariaDB** (hoặc MySQL)
- **Node.js 18+** (khuyên dùng bản 20 LTS)
- Không cần cài Maven rời vì trong `backend/` đã có sẵn `./mvnw` và `mvnw.cmd`.

---

## 5. Cách cài đặt và chạy dự án

### Bước 1: Clone repo về máy

```bash
git clone https://github.com/TheAnhPink/BookingTour.git
cd BookingTour
```

### Bước 2: Tạo Database và chạy file SQL

1. Tạo database tên `bookingtour_final` trong MariaDB:
   ```sql
   CREATE DATABASE bookingtour_final CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE bookingtour_final;
   ```
2. Chạy file **`backend/sql/taobang.sql`** để tạo bảng.
3. Chạy tiếp file **`backend/sql/test-nhieuDL.sql`** (nhiều dữ liệu mẫu để test đầy đủ) hoặc `backend/sql/insert-demo.sql`.

### Bước 3: Chỉnh file cấu hình Backend

Mở `backend/src/main/resources/application.properties` và điền thông tin database + các key của máy bạn:

```properties
server.port=8080

# Database MariaDB
spring.datasource.url=jdbc:mariadb://localhost:3306/bookingtour_final
spring.datasource.username=root
spring.datasource.password=MAT_KHAU_DB_CUA_BAN

spring.jpa.hibernate.ddl-auto=none
spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
spring.jpa.open-in-view=false

# JWT
app.jwt.secret=CHUOI_BASE64_BI_MAT_TOI_THIEU_32_KY_TU
app.jwt.expiration-ms=86400000

# Upload ảnh (không điền key thì tự lưu về thư mục uploads/tours/)
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB
app.imgbb.api-key=

# Gemini AI (không điền key thì chat AI vẫn tự trả lời theo dữ liệu trong DB)
spring.ai.model.chat=google-genai
spring.ai.google.genai.api-key=GEMINI_API_KEY
spring.ai.google.genai.chat.options.model=gemini-3.1-flash-lite-preview
spring.ai.google.genai.chat.options.max-output-tokens=450

# VietQR & SePay
app.vietqr.bank-id=MB
app.vietqr.account-no=040905300905
app.vietqr.account-name=LE THE ANH
app.webhook.api-key=bookingtour_sepay

# VNPay Sandbox
app.vnpay.tmn-code=TMN_CODE
app.vnpay.hash-secret=HASH_SECRET
app.vnpay.pay-url=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
app.vnpay.return-url=http://localhost:5173/payment-result
```

### Bước 4: Chạy Backend

```bash
cd backend
# Windows:
.\mvnw.cmd spring-boot:run

# macOS / Linux:
./mvnw spring-boot:run
```

Backend chạy tại: `http://localhost:8080`  
Tài liệu API (Swagger UI): `http://localhost:8080/swagger-ui.html` *(bấm nút **Authorize** và dán JWT để test các API cần đăng nhập)*.

### Bước 5: Chạy Frontend Web (`frontend/` — Môn WWW)

```bash
cd frontend
npm install
npm run dev
```

Mở trình duyệt vào: `http://localhost:5173`

### Bước 6: Chạy App Mobile (`frontend_rn/` — Môn Di động)

```bash
cd frontend_rn
npm install
npm run web   # Xem nhanh trên web ở http://localhost:8081
# hoặc:
npm start     # Mở bằng Expo Go trên điện thoại
```

---

## 6. Chạy test ở Backend & Postman Collection

- Chạy Unit Test & Controller Test:
```bash
cd backend
.\mvnw.cmd test
```
- **Postman Collection:** Import file [`postman/BookingTour_Collection.json`](postman/BookingTour_Collection.json) vào Postman (đã có sẵn biến `{{baseUrl}}`, tự lưu `{{token}}` / `{{adminToken}}` và đầy đủ cả request thành công lẫn test lỗi 400/401/403/404).

---

## 7. Tài khoản & thông tin để test nhanh

- **Tài khoản mẫu trong SQL:**
  - Admin: `admin@bookingtour.com`
  - Khách hàng: `an.nguyen@gmail.com`
  - *(Hoặc tạo tài khoản mới trực tiếp trên nút Đăng ký.)*
- **Test thanh toán VietQR (hỗ trợ cả 2 cách):**
  - **Chuyển khoản thật + nhận thông báo tự động (SePay Webhook):** Dùng app ngân hàng quét mã QR (đã điền sẵn STK, số tiền và nội dung `WWWTRAVEL DH{maDonHang}`). Sau khi chuyển khoản, SePay tự bắn webhook về `/api/public/thanh-toan/vietqr/webhook`, Backend tự xác nhận đơn và giao diện tự nhảy sang màn hình thành công sau vài giây. *(Nếu chạy Backend ở máy local thì mở thêm đường hầm `cloudflared tunnel --url http://localhost:8080` và gắn link vào SePay; còn chạy trên Render thì dùng thẳng link deploy.)*
  - **Giả lập thanh toán nhanh (Demo):** Bấm nút **"Giả lập thanh toán thành công (Demo)"** ngay dưới mã QR nếu muốn test nhanh mà không cần chuyển tiền thật.
- **Test thanh toán VNPay Sandbox:**
  - Ngân hàng: `NCB` | Số thẻ: `9704198526191432198` | Tên: `NGUYEN VAN A` | Ngày phát hành: `07/15` | OTP: `123456`.
