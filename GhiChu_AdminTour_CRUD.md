# TÀI LIỆU LUỒNG HOẠT ĐỘNG: QUẢN LÝ TOUR ADMIN (TOUR, LỊCH TRÌNH, LỊCH KHỞI HÀNH & UPLOAD ẢNH)

Tài liệu này giải thích chi tiết từng file, hàm nào gọi hàm nào, và toàn bộ luồng dữ liệu từ **Frontend (React + TanStack Query)** sang **Backend (Spring Boot + Spring Security + JPA)** cho chức năng Quản lý Tour của Admin.

---

## 1. Sơ đồ tổng quan luồng kết nối

```mermaid
flowchart LR
    UI["TourManage.jsx\n(Bảng + Modal 3 Tab)"] --> HOOK["useAdminTours.js\n(TanStack Query Hooks)"]
    HOOK --> API["adminTourApi.js\n(Gọi endpoint)"]
    API --> AXIOS["axiosClient.js\n(Tự gắn JWT Bearer)"]
    AXIOS --> SEC["SecurityConfig +\nJwtAuthenticationFilter\n(Kiểm tra ROLE_QUAN_TRI_VIEN)"]
    SEC --> CTRL["Admin*Controller\n(@Valid kiểm tra DTO)"]
    CTRL --> SVC["*ServiceImpl\n(@Transactional xử lý nghiệp vụ)"]
    SVC --> REPO["*Repository\n(Truy vấn MariaDB)"]
    CTRL -.->|Lỗi @Valid / Runtime / 404| EX["GlobalExceptionHandler\n(Trả JSON lỗi chuẩn)"]
    EX -.->|parseApiError()| UI
```

### Quy tắc chung của toàn bộ luồng:
1. **Spring Security** chặn mọi URL `/api/admin/**` → bắt buộc request phải có header `Authorization: Bearer <token>` và tài khoản có vai trò `ROLE_QUAN_TRI_VIEN`.
2. **Axios Interceptor** (`axiosClient.js`) tự động đọc `localStorage.getItem('wwwtravel_access_token')` gắn vào mọi request nên các file API không cần tự truyền token thủ công.
3. **TanStack Query** (`useAdminTours.js`):
   - `useQuery`: tự quản lý `data`, `isLoading`, `isError`, cache theo `queryKey`.
   - `useMutation`: dùng cho Thêm / Sửa / Xóa; khi thành công sẽ gọi `queryClient.invalidateQueries(...)` để **tự động gọi lại API tải danh sách mới nhất** mà không cần tự gọi `fetchTours()`.

---

## 2. Bản đồ toàn bộ file đã tạo & chỉnh sửa

### A. Phía Backend (`backend/src/main/java/iuh/fit/backend/`)

| File | Nhiệm vụ chính |
|---|---|
| `dto/request/admin/AdminTourRequest.java` | Nhận dữ liệu Thêm/Sửa Tour từ FE, gắn `@Valid` (`@NotBlank`, `@Size`, `@DecimalMin`, `@Pattern`, ...) |
| `dto/response/admin/AdminTourRespone.java` | Trả đầy đủ 17 trường của Tour (gồm giá NL/TE/EB, `maLoaiTour`, `tenLoaiTour`, `trangThai`, `tenTrangThai`) |
| `repository/TourRepository.java` | Thêm `getAdminTours(...)` lấy cả tour `HOAT_DONG` và `TAM_NGUNG`, hỗ trợ tìm kiếm & lọc |
| `service/TourService.java` & `service/impl/TourServiceImpl.java` | Bổ sung `getAdminTours`, `getAdminTourById`, `saveAdminTour` (có `@Transactional`) |
| `controller/admin/AdminTourController.java` | 5 API `/api/admin/tours` (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`) |
| `dto/request/admin/AdminLichTrinhRequest.java` | Nhận `ngayThu`, `tieuDe`, `noiDung` kèm `@Valid` |
| `dto/response/admin/AdminLichTrinhResponse.java` | Trả về thông tin 1 ngày lịch trình |
| `service/LichTrinhService.java` & `service/impl/LichTrinhServiceImpl.java` | Nghiệp vụ CRUD lịch trình theo `maTour` |
| `controller/admin/AdminLichTrinhController.java` | 4 API `/api/admin/tours/{maTour}/lich-trinh` và `/api/admin/lich-trinh/{maLichTrinh}` |
| `dto/request/admin/AdminLichKhoiHanhRequest.java` | Nhận dữ liệu Lịch khởi hành kèm `@Valid` và `@AssertTrue` (`isNgayKetThucHopLe`, `isSoChoHopLe`) |
| `dto/response/admin/AdminLichKhoiHanhResponse.java` | Trả đầy đủ thông tin Lịch khởi hành + Khách sạn + trạng thái |
| `entity/LichKhoiHanh.java` | Gỡ `@Future` ở Entity để Admin sửa được trạng thái lịch cũ (chỉ kiểm tra tương lai lúc tạo mới trong Service) |
| `repository/LichKhoiHanhRepository.java` | Thêm `findAllByMaTourForAdmin` lấy tất cả lịch của 1 tour (mọi trạng thái) |
| `service/LichKhoiHanhService.java` & `service/impl/LichKhoiHanhServiceImpl.java` | Bổ sung `getAdminByMaTour`, `saveAdmin` |
| `controller/admin/AdminLichKhoiHanhController.java` | 4 API `/api/admin/lich-khoi-hanh` (`GET /tour/{maTour}`, `POST`, `PUT /{id}`, `DELETE /{id}`) |
| `controller/admin/AdminUploadController.java` | 2 API `POST /api/admin/upload/image` (lưu file ảnh vào `uploads/tours/`) và `DELETE /api/admin/upload/image` |
| `config/WebConfig.java` | Thêm `addResourceHandlers` ánh xạ `/uploads/**` ra thư mục `uploads/` trên ổ đĩa |
| `exception/GlobalExceptionHandler.java` | Bắt `@Valid` (trả `400` dạng `Map<field, msg>`), `NotFoundException` (`404`), `RuntimeException` (`400`) |
| `resources/application.properties` | Tăng giới hạn dung lượng upload lên `10MB/file` (`20MB/request`) |

### B. Phía Frontend (`frontend/src/`)

| File | Nhiệm vụ chính |
|---|---|
| `Main.jsx` | Khởi tạo `QueryClient` và bọc `<App />` trong `<QueryClientProvider>` để toàn app dùng được TanStack Query |
| `api/axiosClient.js` | Thêm Request Interceptor tự đọc `wwwtravel_access_token` trong `localStorage` gắn vào header `Authorization: Bearer ...` |
| `api/admin/adminTourApi.js` | Gom tất cả hàm gọi axios cho Tour, Loại tour, Lịch trình, Lịch khởi hành, Khách sạn và Upload/Xóa ảnh |
| `hooks/useAdminTours.js` | Chứa toàn bộ TanStack Query hooks (`useQuery`, `useMutation`) và hàm `parseApiError(err)` chuẩn hóa lỗi từ Backend |
| `pages/admin/TourManage.jsx` | Giao diện chính: Bảng danh sách Tour + Modal 3 Tab (`Thông tin chung`, `Lịch trình`, `Lịch khởi hành`) + `ImageUploadBox` |

---

## 3. Luồng hoạt động chi tiết từng chức năng

### Luồng 1: Tải danh sách Tour, Tìm kiếm, Lọc và Phân trang
1. **Người dùng** vào trang `/admin/tours` (hoặc gõ ô tìm kiếm, đổi `<select>` loại tour/trạng thái, bấm số trang).
2. **`TourManage.jsx`** cập nhật state (`tenTim`, `maLoaiTim`, `trangThaiTim`, `page`) → tạo object `queryParams` → truyền vào hook **`useAdminTours(queryParams)`**.
3. **`useAdminTours`** (`useAdminTours.js`) thấy `queryKey: ['adminTours', params]` thay đổi → tự động gọi `adminTourApi.getTours(params)`.
   - Có `placeholderData: keepPreviousData` nên khi chuyển trang sẽ giữ dữ liệu cũ cho tới khi trang mới tải xong, không bị chớp màn hình.
4. **`adminTourApi.getTours`** gọi `axiosClient.get('/admin/tours', { params })`.
5. **`axiosClient.js`** gắn `Authorization: Bearer <token>` → gửi `GET http://localhost:8080/api/admin/tours?...`.
6. **`AdminTourController.getDanhSachTourAdmin()`** nhận request → gọi **`TourServiceImpl.getAdminTours()`** → gọi **`TourRepository.getAdminTours()`** (sắp xếp `maTour DESC`, phân trang).
7. **`TourServiceImpl.toAdminTourResponse()`** chuyển từng `Tour` sang `AdminTourRespone` → trả về HTTP `200` dạng `Page<AdminTourRespone>` (`{ content: [...], totalPages: ... }`).
8. **`TourManage.jsx`** đọc `tourPage.content` để render bảng (ảnh, tên, loại tour, giá NL/TE/EB, badge trạng thái) và `tourPage.totalPages` để render nút phân trang.
   - Song song đó, `useAdminLoaiTours()` gọi `GET /api/loai-tour` (cache 5 phút bằng `staleTime`) để đổ danh sách vào `<select>` Loại Tour.

---

### Luồng 2: Kéo thả / Dán (`Ctrl+V`) / Chọn ảnh & Hiển thị ảnh
1. **Người dùng** ở Tab 1 của Modal thực hiện 1 trong 3 cách trên component **`ImageUploadBox`** (`TourManage.jsx`):
   - Kéo file ảnh từ máy thả vào khung (`onDrop`).
   - Click vào khung rồi nhấn `Ctrl+V` dán ảnh từ clipboard (`onPaste`).
   - Bấm vào khung chọn file ảnh từ máy (`<input type="file">`).
2. **`ImageUploadBox.handleFileUpload(file)`** kiểm tra file phải là `image/*` → gọi **`uploadMutation.mutateAsync(file)`** (`useUploadImage` trong `useAdminTours.js`).
3. **`adminTourApi.uploadImage(file)`** đóng gói `FormData` (`formData.append('file', file)`) → gửi `POST /api/admin/upload/image` với `Content-Type: multipart/form-data`.
4. **`AdminUploadController.uploadImage()`**:
   - Kiểm tra file không rỗng, đúng đuôi (`jpg, jpeg, png, webp, gif`).
   - Tạo tên file duy nhất bằng `UUID.randomUUID() + "." + ext`.
   - Lưu file vào thư mục `uploads/tours/` trên máy server.
   - Trả về JSON: `{ "url": "http://localhost:8080/uploads/tours/<uuid>.jpg", "fileName": "..." }`.
5. **`ImageUploadBox`** nhận `res.url` → gọi `onChange(res.url)` cập nhật `form.hinhAnhChinh` → hiển thị ngay ảnh xem trước (`<img src={value} />`) và điền link vào ô input bên dưới.
   - Nếu trước đó đang có ảnh tạm trên `/uploads/tours/` và người dùng **đổi ảnh khác** hoặc bấm **Xóa ảnh**, frontend tự gọi `deleteMutation.mutate(oldUrl)` → `DELETE /api/admin/upload/image?url=...` để dọn file thừa trên server.
6. Khi Admin bấm **Tạo Tour / Cập nhật Tour**, chuỗi `http://localhost:8080/uploads/tours/...` được lưu vào cột `hinhAnhChinh` trong MariaDB. Khi GET danh sách tour, trình duyệt tải ảnh qua đường dẫn `/uploads/**` mà `WebConfig.addResourceHandlers` đã mở sẵn.

---

### Luồng 3: Thêm mới / Chỉnh sửa Tour & Bắt lỗi `@Valid`
1. **Người dùng** bấm **`+ Thêm Tour mới`** (`openCreateModal`) hoặc **`Sửa`** (`openEditModal(tour, 'info')`), điền form (có nút **Tự tính giá TE 75% & EB 25%** gọi `handleAutoCalcPrices`) rồi bấm Submit.
2. **`TourManage.jsx` → `handleSubmitTour(e)`**:
   - Chạy `validateClient()` kiểm tra nhanh rỗng/số âm phía trình duyệt.
   - Ép kiểu số (`Number(...)`) rồi gọi **`saveTourMutation.mutateAsync({ maTour: editingId, payload })`**.
3. **`useSaveAdminTour`** (`useAdminTours.js`):
   - Nếu `maTour` là `null` → gọi `adminTourApi.createTour(payload)` (`POST /api/admin/tours`).
   - Nếu có `maTour` → gọi `adminTourApi.updateTour(maTour, payload)` (`PUT /api/admin/tours/{maTour}`).
4. **`AdminTourController.themTour()` / `capNhatTour()`**:
   - Spring Boot chạy **`@Valid`** trên `AdminTourRequest` **trước khi** vào trong thân hàm Controller.
   - Nếu có lỗi (VD: `tenTour < 5 ký tự`, `mucDoVanDong > 5`, sai định dạng ảnh) → Spring ném `MethodArgumentNotValidException` → **`GlobalExceptionHandler.handleValidationExceptions()`** bắt lại và trả HTTP `400` với JSON dạng phẳng:
     ```json
     { "tenTour": "Tên tour phải từ 5 đến 200 ký tự", "mucDoVanDong": "Mức độ vận động từ 1 đến 5" }
     ```
   - Nếu hợp lệ → gọi **`TourServiceImpl.saveAdminTour(request, maTour)`** tìm `LoaiTour`, gán thuộc tính, lưu `tourRepository.save(tour)`, trả HTTP `201`/`200` kèm `AdminTourRespone`.
5. **Frontend nhận kết quả**:
   - **Thành công**: `useSaveAdminTour` chạy `onSuccess` → `queryClient.invalidateQueries({ queryKey: ['adminTours'] })` → bảng Tour tự cập nhật.
     - Nếu đang **Tạo mới**: giữ Modal mở và gán `setEditingId(saved.maTour)` để Admin chuyển thẳng sang Tab 2 (Lịch trình) & Tab 3 (Lịch khởi hành).
     - Nếu đang **Cập nhật**: đóng Modal và hiện thông báo thành công.
   - **Thất bại (`catch`)**: gọi `parseApiError(err)`:
     - Nếu là lỗi `@Valid` (`400` dạng `Map<field, msg>`) → gán vào `setFieldErrors(parsed.fieldErrors)` → component `<Field error={fieldErrors.tenTour}>` hiện chữ đỏ ngay dưới từng ô sai.
     - Nếu là lỗi `401`/`403`/`404`/nghiệp vụ → hiện banner đỏ ở `generalError`.

---

### Luồng 4: Xóa Tour
1. **Người dùng** bấm **`Xóa`** → xác nhận `window.confirm` → gọi `deleteTourMutation.mutateAsync(tour.maTour)`.
2. **`useDeleteAdminTour`** gọi `DELETE /api/admin/tours/{maTour}` → **`AdminTourController.xoaTour()`** → **`TourServiceImpl.delete(maTour)`**.
3. Nếu tour chưa có khách đặt → xóa thành công → `invalidateQueries(['adminTours'])` tự tải lại bảng.
4. Nếu tour đã có đơn hàng (dính khóa ngoại) → `TourServiceImpl` ném `RuntimeException("Không thể xóa Tour này vì đã có khách hàng đặt...")` → `GlobalExceptionHandler` trả `400` `{ message: "..." }` → Frontend hiện thông báo đỏ lên `pageNotice`.

---

### Luồng 5: CRUD Lịch trình Tour (Tab 2 — `TourItineraryTab`)
1. **Mở Tab 2** (bấm nút **`Lịch trình`** ngoài bảng hoặc chuyển sang Tab `2. Lịch trình` trong Modal khi đã có `editingId`).
2. **`TourItineraryTab`** gọi **`useAdminLichTrinhs(maTour)`** → `GET /api/admin/tours/{maTour}/lich-trinh` → `AdminLichTrinhController.getByTour()` → `LichTrinhServiceImpl.getByMaTour()` → `LichTrinhTourRepository.findByTour_MaTourOrderByNgayThuAsc()` → hiển thị danh sách từng ngày theo thứ tự `Ngày 1, 2, 3...`.
3. **Thêm / Sửa ngày**: Submit form → gọi **`useSaveLichTrinh(maTour)`**:
   - Tạo mới: `POST /api/admin/tours/{maTour}/lich-trinh` (`@Valid AdminLichTrinhRequest`).
   - Cập nhật: `PUT /api/admin/lich-trinh/{maLichTrinh}` (`@Valid AdminLichTrinhRequest`).
   - Thành công → `invalidateQueries(['adminLichTrinhs', maTour])` tự tải lại danh sách ngày.
   - Lỗi `@Valid` → hiện chữ đỏ ngay dưới các ô `ngayThu`, `tieuDe`, `noiDung`.
4. **Xóa ngày**: Bấm `Xóa` → `useDeleteLichTrinh(maTour)` → `DELETE /api/admin/lich-trinh/{maLichTrinh}` → tự tải lại danh sách.

---

### Luồng 6: CRUD Lịch khởi hành & Khách sạn (Tab 3 — `TourDepartureTab`)
1. **Mở Tab 3** (bấm nút **`Lịch KH`** ngoài bảng hoặc chuyển sang Tab `3. Lịch khởi hành`).
2. **`TourDepartureTab`** gọi song song 2 query:
   - **`useAdminLichKhoiHanhs(maTour)`** → `GET /api/admin/lich-khoi-hanh/tour/{maTour}` → `AdminLichKhoiHanhController.getByTour()` → `LichKhoiHanhRepository.findAllByMaTourForAdmin()` (lấy tất cả trạng thái lịch của tour).
   - **`useAdminKhachSans()`** → `GET /api/khach-san` để đổ danh sách khách sạn kèm hạng sao vào `<select>`.
3. **Thêm / Sửa lịch khởi hành**:
   - Input `<input type="datetime-local">` trả chuỗi `YYYY-MM-DDTHH:mm` → Frontend tự nối `:00` thành `YYYY-MM-DDTHH:mm:ss` cho khớp `LocalDateTime` của Spring Boot.
   - Gọi **`useSaveLichKhoiHanh(maTour)`** → `POST /api/admin/lich-khoi-hanh` hoặc `PUT /api/admin/lich-khoi-hanh/{id}`.
   - Backend chạy **`@Valid AdminLichKhoiHanhRequest`**:
     - Kiểm tra các field rỗng / âm.
     - Chạy 2 hàm `@AssertTrue`: `isNgayKetThucHopLe()` (nếu sai trả key `ngayKetThucHopLe`) và `isSoChoHopLe()` (nếu sai trả key `soChoHopLe`).
   - Frontend gán `error={errors.ngayKetThuc || errors.ngayKetThucHopLe}` và `error={errors.soChoConLai || errors.soChoHopLe}` để hiện đúng chữ đỏ ngay dưới ô **Ngày kết thúc** và **Số chỗ còn lại**.
   - Nếu tạo mới mà `ngayKhoiHanh` không lớn hơn hiện tại → `LichKhoiHanhServiceImpl.saveAdmin()` ném `RuntimeException` → hiện lỗi ở banner đỏ.
   - Thành công → `invalidateQueries(['adminLichKhoiHanhs', maTour])` tự tải lại danh sách lịch.
4. **Xóa lịch khởi hành**: Bấm `Xóa` → `useDeleteLichKhoiHanh(maTour)` → `DELETE /api/admin/lich-khoi-hanh/{id}`. Nếu lịch đã có đơn đặt (dính khóa ngoại `ChiTietDonHang`), Backend báo lỗi và Frontend hiển thị thông báo rõ ràng.

---

## 4. Tóm tắt ngắn cơ chế TanStack Query & `@Valid`

- **Tại sao dùng TanStack Query (`useAdminTours.js`)?**
  - Không phải viết tay `useEffect` + `useState(loading)` + `useState(data)` lặp đi lặp lại cho từng bảng/tab.
  - Cache dữ liệu thông minh (`LoaiTour`, `KhachSan` chỉ gọi 1 lần trong 5 phút).
  - Sau mỗi hành động Thêm/Sửa/Xóa (`useMutation`), chỉ cần `invalidateQueries` là dữ liệu tự đồng bộ lại với DB.
- **Chuỗi truyền lỗi `@Valid` từ Backend lên Frontend**:
  1. DTO khai báo `@NotBlank`, `@Size`, `@Min`, `@DecimalMin`, `@AssertTrue`...
  2. Controller gắn `@Valid @RequestBody`.
  3. `GlobalExceptionHandler` bắt `MethodArgumentNotValidException` → trả HTTP `400` dạng `{ "tenTruong": "Câu lỗi" }`.
  4. `parseApiError(err)` phát hiện HTTP `400` không có `message`/`error` → trả về `{ fieldErrors: data }`.
  5. Component gọi `setFieldErrors(parsed.fieldErrors)` → `<Field error={fieldErrors.tenTruong}>` hiển thị chữ đỏ ngay dưới ô nhập tương ứng.
