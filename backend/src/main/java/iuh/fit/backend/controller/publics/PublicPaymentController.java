package iuh.fit.backend.controller.publics;

import iuh.fit.backend.entity.*;
import iuh.fit.backend.repository.DonHangRepository;
import iuh.fit.backend.repository.ThanhToanRepository;
import iuh.fit.backend.service.tudong.TuDongHuyDonQuaHanService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/public/thanh-toan")
@RequiredArgsConstructor
public class PublicPaymentController {

    private final DonHangRepository donHangRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final TuDongHuyDonQuaHanService tuDongHuyDonQuaHanService;

    @Value("${app.vietqr.bank-id:MB}")
    private String maNganHangVietQr;

    @Value("${app.vietqr.account-no:040905300905}")
    private String soTaiKhoanVietQr;

    @Value("${app.vietqr.account-name:LE THE ANH}")
    private String tenChuTaiKhoanVietQr;

    @Value("${app.webhook.api-key:}")
    private String khoaWebhookSePay;

    @Value("${app.vnpay.tmn-code:YOUR_TMN_CODE}")
    private String maWebsiteVnPay;

    @Value("${app.vnpay.hash-secret:YOUR_HASH_SECRET}")
    private String khoaBiMatVnPay;

    @Value("${app.vnpay.pay-url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}")
    private String linkCongVnPay;

    @Value("${app.vnpay.return-url:http://localhost:5173/payment-result}")
    private String linkTraVeMacDinhVnPay;

    @GetMapping("/khoi-tao/{maDonHang}")
    public ResponseEntity<?> khoiTaoThanhToan(
            @PathVariable Long maDonHang,
            @RequestParam(defaultValue = "VIETQR") String phuongThuc,
            @RequestParam(required = false) String returnUrl,
            HttpServletRequest request) {

        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        // qua 15 phut chua thanh toan thi huy don luon
        tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang);

        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch thanh toán"));

        long conLaiGiay = tinhSoGiayConLai(donHang);
        long soTien = thanhToan.getSoTien().longValue();
        String noiDung = "WWWTRAVEL DH" + donHang.getMaDonHang();

        if ("VNPAY".equalsIgnoreCase(phuongThuc)) {
            String linkTraVe = chonLinkTraVe(returnUrl);
            String linkThanhToan = (thanhToan.getTrangThai() == TrangThaiThanhToan.DA_THANH_TOAN || soTien <= 0)
                    ? ""
                    : taoDuongDanVnPay(maDonHang, soTien, noiDung, layDiaChiIp(request), linkTraVe);

            Map<String, Object> ketQua = new LinkedHashMap<>();
            ketQua.put("phuongThuc", "VNPAY");
            ketQua.put("maDonHang", maDonHang);
            ketQua.put("soTien", soTien);
            ketQua.put("noiDung", noiDung);
            ketQua.put("paymentUrl", linkThanhToan);
            ketQua.put("trangThai", thanhToan.getTrangThai().name());
            ketQua.put("trangThaiDonHang", donHang.getTrangThai().name());
            ketQua.put("conLaiGiay", conLaiGiay);
            return ResponseEntity.ok(ketQua);
        }

        // tao link anh VietQR theo thong tin ngan hang
        String linkQr = String.format(
                "https://img.vietqr.io/image/%s-%s-compact2.png?amount=%d&addInfo=%s&accountName=%s",
                maNganHangVietQr,
                soTaiKhoanVietQr,
                soTien,
                URLEncoder.encode(noiDung, StandardCharsets.UTF_8),
                URLEncoder.encode(tenChuTaiKhoanVietQr, StandardCharsets.UTF_8)
        );

        Map<String, Object> ketQua = new LinkedHashMap<>();
        ketQua.put("phuongThuc", "VIETQR");
        ketQua.put("maDonHang", maDonHang);
        ketQua.put("soTien", soTien);
        ketQua.put("noiDung", noiDung);
        ketQua.put("qrUrl", linkQr);
        ketQua.put("bankId", maNganHangVietQr);
        ketQua.put("accountNo", soTaiKhoanVietQr);
        ketQua.put("accountName", tenChuTaiKhoanVietQr);
        ketQua.put("trangThai", thanhToan.getTrangThai().name());
        ketQua.put("trangThaiDonHang", donHang.getTrangThai().name());
        ketQua.put("conLaiGiay", conLaiGiay);
        return ResponseEntity.ok(ketQua);
    }

    @GetMapping("/trang-thai/{maDonHang}")
    public ResponseEntity<?> kiemTraTrangThai(@PathVariable Long maDonHang) {
        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang);

        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch"));

        return ResponseEntity.ok(Map.of(
                "maDonHang", maDonHang,
                "trangThai", thanhToan.getTrangThai().name(),
                "trangThaiDonHang", donHang.getTrangThai().name(),
                "conLaiGiay", tinhSoGiayConLai(donHang)
        ));
    }

    private long tinhSoGiayConLai(DonHang donHang) {
        if (donHang == null || donHang.getTrangThai() != TrangThaiDonHang.CHO_XU_LY || donHang.getNgayDat() == null) {
            return 0L;
        }
        LocalDateTime hanChot = donHang.getNgayDat().plusMinutes(TuDongHuyDonQuaHanService.SO_PHUT_CHO_THANH_TOAN);
        long soGiay = Duration.between(LocalDateTime.now(), hanChot).getSeconds();
        return Math.max(0L, soGiay);
    }

    // webhook nhan thong bao tien vao tu SePay
    @PostMapping("/vietqr/webhook")
    public ResponseEntity<?> vietQrWebhook(
            @RequestHeader(value = "Authorization", required = false) String headerXacThuc,
            @RequestBody Map<String, Object> duLieuGuiLen) {

        if (khoaWebhookSePay != null && !khoaWebhookSePay.isBlank()) {
            String khoaHopLe = "Apikey " + khoaWebhookSePay;
            if (!khoaHopLe.equals(headerXacThuc) && !khoaWebhookSePay.equals(headerXacThuc)) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid webhook key"));
            }
        }

        // chi xu ly giao dich tien vao (in), bo qua tien ra (out)
        String loaiGiaoDich = Objects.toString(duLieuGuiLen.get("transferType"), "in");
        if ("out".equalsIgnoreCase(loaiGiaoDich)) {
            return ResponseEntity.ok(Map.of("success", true, "ignored", "outgoing transfer"));
        }

        String noiDungChuyenKhoan = Objects.toString(
                duLieuGuiLen.get("content"),
                Objects.toString(duLieuGuiLen.get("description"), "")
        );
        long soTienNhan = docSoAnToan(duLieuGuiLen.get("transferAmount"));
        if (soTienNhan <= 0) {
            soTienNhan = docSoAnToan(duLieuGuiLen.get("amount"));
        }

        // tim ma don dang DH123 trong noi dung chuyen khoan
        Matcher khopMaDon = Pattern.compile("DH(\\d+)", Pattern.CASE_INSENSITIVE).matcher(noiDungChuyenKhoan);
        if (!khopMaDon.find()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy mã đơn hàng DH{id} trong nội dung"));
        }

        Long maDonHang = Long.parseLong(khopMaDon.group(1));
        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang).orElse(null);
        DonHang donHang = donHangRepository.findById(maDonHang).orElse(null);

        if (thanhToan == null || donHang == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Đơn hàng không tồn tại"));
        }

        if (tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang) || donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Đơn hàng đã hết hạn thanh toán"));
        }

        if (soTienNhan >= thanhToan.getSoTien().longValue()) {
            danhDauThanhCong(donHang, thanhToan);
        }

        return ResponseEntity.ok(Map.of("success", true, "maDonHang", maDonHang));
    }

    @PostMapping("/vietqr/gia-lap-thanh-cong/{maDonHang}")
    public ResponseEntity<?> giaLapVietQrThanhCong(@PathVariable Long maDonHang) {
        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        if (tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang) || donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return ResponseEntity.badRequest().body(Map.of("message", "Đơn hàng đã hết hạn 15 phút và bị hủy"));
        }
        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch"));

        danhDauThanhCong(donHang, thanhToan);
        return ResponseEntity.ok(Map.of("maDonHang", maDonHang, "trangThai", TrangThaiThanhToan.DA_THANH_TOAN.name()));
    }

    @GetMapping("/vnpay/ipn")
    public ResponseEntity<?> vnPayIpn(@RequestParam Map<String, String> danhSachThamSo) {
        return xuLyKetQuaVnPay(danhSachThamSo, true);
    }

    @GetMapping("/vnpay/return")
    public ResponseEntity<?> vnPayReturn(@RequestParam Map<String, String> danhSachThamSo) {
        return xuLyKetQuaVnPay(danhSachThamSo, false);
    }

    // trang ket qua HTML tra ve cho app mobile sau khi thanh toan VNPay xong
    @GetMapping(value = "/vnpay/return-page", produces = MediaType.TEXT_HTML_VALUE + ";charset=UTF-8")
    public ResponseEntity<String> vnPayReturnPage(@RequestParam Map<String, String> danhSachThamSo) {
        ResponseEntity<?> ketQuaXuLy = xuLyKetQuaVnPay(danhSachThamSo, false);
        @SuppressWarnings("unchecked")
        Map<String, Object> duLieu = ketQuaXuLy.getBody() instanceof Map
                ? (Map<String, Object>) ketQuaXuLy.getBody()
                : Map.of();

        boolean thanhCong = Boolean.TRUE.equals(duLieu.get("success"));
        String maDonHang = Objects.toString(duLieu.get("maDonHang"), "");
        String thongBao = Objects.toString(duLieu.get("message"),
                thanhCong ? "Thanh toán VNPay thành công!" : "Giao dịch VNPay chưa hoàn tất.");
        long soTien = docSoAnToan(duLieu.get("soTien"));

        String tieuDe = thanhCong ? "Thanh toán thành công" : "Thanh toán chưa hoàn tất";
        String mauChu = thanhCong ? "#15803d" : "#dc2626";
        String mauNen = thanhCong ? "#f0fdf4" : "#fef2f2";
        String bieuTuong = thanhCong ? "&#10004;" : "&#10006;";
        String dongSoTien = soTien > 0
                ? String.format("<p style='margin:6px 0;color:#334155;'>Số tiền: <strong>%,d đ</strong></p>", soTien)
                : "";
        String dongMaDon = !maDonHang.isBlank()
                ? String.format("<p style='margin:6px 0;color:#334155;'>Mã đơn hàng: <strong>#%s</strong></p>", maDonHang)
                : "";

        String trangHtml = """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>%s - WWWTravel</title>
                </head>
                <body style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;">
                  <div style="max-width:420px;width:100%%;background:#fff;border-radius:16px;padding:28px 24px;box-shadow:0 10px 30px rgba(15,23,42,0.08);text-align:center;">
                    <div style="width:64px;height:64px;border-radius:50%%;background:%s;color:%s;display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto 16px;">%s</div>
                    <h2 style="margin:0 0 10px;color:#0f172a;font-size:22px;">%s</h2>
                    <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.5;">%s</p>
                    %s
                    %s
                    <p style="margin:20px 0 0;color:#64748b;font-size:13px;">Bạn có thể đóng trang này và quay lại ứng dụng <strong>WWWTravel</strong>.</p>
                  </div>
                </body>
                </html>
                """.formatted(tieuDe, mauNen, mauChu, bieuTuong, tieuDe, thoatKyTuHtml(thongBao), dongMaDon, dongSoTien);

        return ResponseEntity.ok(trangHtml);
    }

    private ResponseEntity<?> xuLyKetQuaVnPay(Map<String, String> thamSo, boolean laIpn) {
        String chuKyGuiVe = thamSo.get("vnp_SecureHash");

        // gom cac tham so vnp_ (tru chu ky) va sap xep tang dan de tinh lai checksum
        Map<String, String> cacTruong = new TreeMap<>();
        for (Map.Entry<String, String> muc : thamSo.entrySet()) {
            String tenTruong = muc.getKey();
            if (tenTruong != null && tenTruong.startsWith("vnp_")
                    && !"vnp_SecureHash".equals(tenTruong)
                    && !"vnp_SecureHashType".equals(tenTruong)) {
                cacTruong.put(tenTruong, muc.getValue());
            }
        }

        String duLieuKy = taoChuoiKyVnPay(cacTruong);
        String chuKyTinhLai = kyHmacSha512(khoaBiMatVnPay.trim(), duLieuKy);

        if (chuKyGuiVe == null || !chuKyGuiVe.equalsIgnoreCase(chuKyTinhLai)) {
            return ResponseEntity.ok(laIpn
                    ? Map.of("RspCode", "97", "Message", "Invalid Checksum")
                    : Map.of("success", false, "message", "Sai chữ ký xác thực VNPay (Checksum không khớp)."));
        }

        String maThamChieu = cacTruong.get("vnp_TxnRef");
        String maPhanHoi = cacTruong.get("vnp_ResponseCode");
        String trangThaiGiaoDich = cacTruong.get("vnp_TransactionStatus");
        long soTienVnPay = docSoAnToan(cacTruong.get("vnp_Amount")) / 100;

        Long maDonHang = tachMaDonTuMaGiaoDich(maThamChieu);
        if (maDonHang == null) {
            return ResponseEntity.ok(laIpn
                    ? Map.of("RspCode", "01", "Message", "Order not found")
                    : Map.of("success", false, "message", "Mã giao dịch VNPay không hợp lệ."));
        }

        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang).orElse(null);
        DonHang donHang = donHangRepository.findById(maDonHang).orElse(null);

        if (thanhToan == null || donHang == null) {
            return ResponseEntity.ok(laIpn
                    ? Map.of("RspCode", "01", "Message", "Order not found")
                    : Map.of("success", false, "message", "Không tìm thấy đơn hàng #" + maDonHang));
        }

        if (tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang) || donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return ResponseEntity.ok(laIpn
                    ? Map.of("RspCode", "02", "Message", "Order already cancelled")
                    : Map.of("success", false, "maDonHang", maDonHang, "soTien", soTienVnPay,
                            "message", "Đơn hàng #" + maDonHang + " đã hết hạn thanh toán hoặc đã bị hủy."));
        }

        // ma 00 la thanh toan thanh cong ben VNPay
        if ("00".equals(maPhanHoi) && ("00".equals(trangThaiGiaoDich) || trangThaiGiaoDich == null || trangThaiGiaoDich.isBlank())) {
            if (soTienVnPay < thanhToan.getSoTien().longValue()) {
                return ResponseEntity.ok(laIpn
                        ? Map.of("RspCode", "04", "Message", "Invalid amount")
                        : Map.of("success", false, "maDonHang", maDonHang, "soTien", soTienVnPay,
                                "message", "Số tiền thanh toán không khớp với giá trị đơn hàng."));
            }
            danhDauThanhCong(donHang, thanhToan);

            Map<String, Object> phanHoiThanhCong = new LinkedHashMap<>();
            phanHoiThanhCong.put("success", true);
            phanHoiThanhCong.put("maDonHang", maDonHang);
            phanHoiThanhCong.put("soTien", soTienVnPay);
            phanHoiThanhCong.put("trangThai", "THANH_CONG");
            phanHoiThanhCong.put("message", "Thanh toán VNPay thành công cho đơn hàng #" + maDonHang);
            return ResponseEntity.ok(laIpn
                    ? Map.of("RspCode", "00", "Message", "Confirm Success")
                    : phanHoiThanhCong);
        }

        Map<String, Object> phanHoiThatBai = new LinkedHashMap<>();
        phanHoiThatBai.put("success", false);
        phanHoiThatBai.put("maDonHang", maDonHang);
        phanHoiThatBai.put("soTien", soTienVnPay);
        phanHoiThatBai.put("responseCode", maPhanHoi != null ? maPhanHoi : "");
        phanHoiThatBai.put("message", moTaMaLoiVnPay(maPhanHoi));
        return ResponseEntity.ok(laIpn
                ? Map.of("RspCode", "00", "Message", "Recorded")
                : phanHoiThatBai);
    }

    private void danhDauThanhCong(DonHang donHang, ThanhToan thanhToan) {
        if (thanhToan.getTrangThai() != TrangThaiThanhToan.DA_THANH_TOAN) {
            thanhToan.setTrangThai(TrangThaiThanhToan.DA_THANH_TOAN);
            thanhToan.setThoiGian(LocalDateTime.now());
            thanhToanRepository.save(thanhToan);
        }
        if (donHang.getTrangThai() != TrangThaiDonHang.DA_XAC_NHAN) {
            donHang.setTrangThai(TrangThaiDonHang.DA_XAC_NHAN);
            donHangRepository.save(donHang);
        }
    }

    private String taoDuongDanVnPay(Long maDonHang, long soTien, String noiDung, String diaChiIp, String linkTraVe) {
        Map<String, String> thamSoVnPay = new TreeMap<>();
        thamSoVnPay.put("vnp_Version", "2.1.0");
        thamSoVnPay.put("vnp_Command", "pay");
        thamSoVnPay.put("vnp_TmnCode", maWebsiteVnPay.trim());
        thamSoVnPay.put("vnp_Amount", String.valueOf(soTien * 100));
        thamSoVnPay.put("vnp_CurrCode", "VND");
        // gan them thoi gian de neu khach thanh toan lai cung 1 don thi khong bi trung ma giao dich
        thamSoVnPay.put("vnp_TxnRef", maDonHang + "_" + System.currentTimeMillis());
        thamSoVnPay.put("vnp_OrderInfo", noiDung);
        thamSoVnPay.put("vnp_OrderType", "other");
        thamSoVnPay.put("vnp_Locale", "vn");
        thamSoVnPay.put("vnp_ReturnUrl", linkTraVe);
        thamSoVnPay.put("vnp_IpAddr", diaChiIp);

        TimeZone muiGioVn = TimeZone.getTimeZone("Asia/Ho_Chi_Minh");
        Calendar lich = Calendar.getInstance(muiGioVn);
        SimpleDateFormat dinhDangNgay = new SimpleDateFormat("yyyyMMddHHmmss");
        dinhDangNgay.setTimeZone(muiGioVn);
        thamSoVnPay.put("vnp_CreateDate", dinhDangNgay.format(lich.getTime()));

        lich.add(Calendar.MINUTE, 15);
        thamSoVnPay.put("vnp_ExpireDate", dinhDangNgay.format(lich.getTime()));

        // chuan VNPay 2.1.0 bat buoc encode gia tri bang US_ASCII truoc khi ky
        String duLieuKy = taoChuoiKyVnPay(thamSoVnPay);
        String chuKyBaoMat = kyHmacSha512(khoaBiMatVnPay.trim(), duLieuKy);
        String chuoiTruyVan = taoChuoiTruyVan(thamSoVnPay, true);

        return linkCongVnPay.trim() + "?" + chuoiTruyVan + "&vnp_SecureHash=" + chuKyBaoMat;
    }

    private String taoChuoiKyVnPay(Map<String, String> thamSo) {
        List<String> danhSachKhoa = new ArrayList<>(thamSo.keySet());
        Collections.sort(danhSachKhoa);
        StringBuilder chuoi = new StringBuilder();
        for (String khoa : danhSachKhoa) {
            String giaTri = thamSo.get(khoa);
            if (giaTri != null && !giaTri.isEmpty()) {
                if (chuoi.length() > 0) chuoi.append('&');
                chuoi.append(khoa)
                        .append('=')
                        .append(URLEncoder.encode(giaTri, StandardCharsets.US_ASCII));
            }
        }
        return chuoi.toString();
    }

    private String taoChuoiTruyVan(Map<String, String> thamSo, boolean maHoaGiaTri) {
        List<String> danhSachKhoa = new ArrayList<>(thamSo.keySet());
        Collections.sort(danhSachKhoa);
        StringBuilder chuoi = new StringBuilder();
        for (String khoa : danhSachKhoa) {
            String giaTri = thamSo.get(khoa);
            if (giaTri != null && !giaTri.isEmpty()) {
                if (chuoi.length() > 0) chuoi.append('&');
                chuoi.append(URLEncoder.encode(khoa, StandardCharsets.US_ASCII))
                        .append('=')
                        .append(maHoaGiaTri ? URLEncoder.encode(giaTri, StandardCharsets.US_ASCII) : giaTri);
            }
        }
        return chuoi.toString();
    }

    private String chonLinkTraVe(String linkTuyChon) {
        if (linkTuyChon != null) {
            String daCat = linkTuyChon.trim();
            if (daCat.startsWith("http://") || daCat.startsWith("https://")) {
                return daCat;
            }
        }
        return linkTraVeMacDinhVnPay.trim();
    }

    private Long tachMaDonTuMaGiaoDich(String maThamChieu) {
        if (maThamChieu == null || maThamChieu.isBlank()) return null;
        String phanDau = maThamChieu.split("_")[0].trim();
        try {
            return Long.parseLong(phanDau);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String moTaMaLoiVnPay(String maLoi) {
        if (maLoi == null || maLoi.isBlank()) return "Giao dịch VNPay chưa hoàn tất.";
        return switch (maLoi) {
            case "07" -> "Giao dịch bị nghi ngờ gian lận.";
            case "09" -> "Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking.";
            case "10" -> "Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần.";
            case "11" -> "Đã hết hạn chờ thanh toán. Vui lòng thử thanh toán lại.";
            case "12" -> "Thẻ/Tài khoản đang bị khóa.";
            case "13" -> "Nhập sai mật khẩu xác thực giao dịch (OTP).";
            case "24" -> "Bạn đã hủy giao dịch thanh toán trên VNPay.";
            case "51" -> "Tài khoản không đủ số dư để thực hiện giao dịch.";
            case "65" -> "Tài khoản đã vượt quá hạn mức giao dịch trong ngày.";
            case "75" -> "Ngân hàng thanh toán đang bảo trì.";
            case "79" -> "Nhập sai mật khẩu thanh toán quá số lần quy định.";
            default -> "Giao dịch VNPay thất bại (Mã lỗi: " + maLoi + ").";
        };
    }

    private String thoatKyTuHtml(String vanBan) {
        if (vanBan == null) return "";
        return vanBan.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private String kyHmacSha512(String khoaBiMat, String duLieu) {
        try {
            Mac boMaHoa = Mac.getInstance("HmacSHA512");
            SecretKeySpec khoa = new SecretKeySpec(khoaBiMat.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            boMaHoa.init(khoa);
            byte[] mangByte = boMaHoa.doFinal(duLieu.getBytes(StandardCharsets.UTF_8));
            StringBuilder chuoiHex = new StringBuilder(mangByte.length * 2);
            for (byte b : mangByte) {
                chuoiHex.append(String.format("%02x", b));
            }
            return chuoiHex.toString();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi ký HMAC-SHA512 VNPay", e);
        }
    }

    private String layDiaChiIp(HttpServletRequest request) {
        String diaChiIp = request.getHeader("X-Forwarded-For");
        if (diaChiIp != null && !diaChiIp.isBlank()) {
            diaChiIp = diaChiIp.split(",")[0].trim();
        } else {
            diaChiIp = request.getRemoteAddr();
        }
        // VNPay chi nhan IPv4 nen neu la IPv6 localhost thi doi ve 127.0.0.1
        if (diaChiIp == null || diaChiIp.isBlank() || diaChiIp.contains(":")) {
            return "127.0.0.1";
        }
        return diaChiIp;
    }

    private long docSoAnToan(Object giaTri) {
        if (giaTri == null) return 0L;
        try {
            return Long.parseLong(giaTri.toString().replaceAll("[^0-9-]", ""));
        } catch (NumberFormatException e) {
            return 0L;
        }
    }
}
