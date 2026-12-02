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
    private String vietQrBankId;

    @Value("${app.vietqr.account-no:040905300905}")
    private String vietQrAccountNo;

    @Value("${app.vietqr.account-name:LE THE ANH}")
    private String vietQrAccountName;

    @Value("${app.webhook.api-key:}")
    private String webhookApiKey;

    @Value("${app.vnpay.tmn-code:YOUR_TMN_CODE}")
    private String vnpTmnCode;

    @Value("${app.vnpay.hash-secret:YOUR_HASH_SECRET}")
    private String vnpHashSecret;

    @Value("${app.vnpay.pay-url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}")
    private String vnpPayUrl;

    @Value("${app.vnpay.return-url:http://localhost:5173/payment-result}")
    private String vnpReturnUrl;

    @GetMapping("/khoi-tao/{maDonHang}")
    public ResponseEntity<?> khoiTaoThanhToan(
            @PathVariable Long maDonHang,
            @RequestParam(defaultValue = "VIETQR") String phuongThuc,
            @RequestParam(required = false) String returnUrl,
            HttpServletRequest request) {

        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        // Kiem tra neu don da qua 15 phut chua thanh toan thi huy luon
        tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang);

        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch thanh toán"));

        long conLaiGiay = tinhSoGiayConLai(donHang);
        long soTien = thanhToan.getSoTien().longValue();
        String noiDung = "WWWTRAVEL DH" + donHang.getMaDonHang();

        if ("VNPAY".equalsIgnoreCase(phuongThuc)) {
            String effectiveReturnUrl = resolveReturnUrl(returnUrl);
            String paymentUrl = (thanhToan.getTrangThai() == TrangThaiThanhToan.DA_THANH_TOAN || soTien <= 0)
                    ? ""
                    : buildVnPayUrl(maDonHang, soTien, noiDung, getClientIp(request), effectiveReturnUrl);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("phuongThuc", "VNPAY");
            resp.put("maDonHang", maDonHang);
            resp.put("soTien", soTien);
            resp.put("noiDung", noiDung);
            resp.put("paymentUrl", paymentUrl);
            resp.put("trangThai", thanhToan.getTrangThai().name());
            resp.put("trangThaiDonHang", donHang.getTrangThai().name());
            resp.put("conLaiGiay", conLaiGiay);
            return ResponseEntity.ok(resp);
        }

        String qrUrl = String.format(
                "https://img.vietqr.io/image/%s-%s-compact2.png?amount=%d&addInfo=%s&accountName=%s",
                vietQrBankId,
                vietQrAccountNo,
                soTien,
                URLEncoder.encode(noiDung, StandardCharsets.UTF_8),
                URLEncoder.encode(vietQrAccountName, StandardCharsets.UTF_8)
        );

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("phuongThuc", "VIETQR");
        resp.put("maDonHang", maDonHang);
        resp.put("soTien", soTien);
        resp.put("noiDung", noiDung);
        resp.put("qrUrl", qrUrl);
        resp.put("bankId", vietQrBankId);
        resp.put("accountNo", vietQrAccountNo);
        resp.put("accountName", vietQrAccountName);
        resp.put("trangThai", thanhToan.getTrangThai().name());
        resp.put("trangThaiDonHang", donHang.getTrangThai().name());
        resp.put("conLaiGiay", conLaiGiay);
        return ResponseEntity.ok(resp);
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
        long seconds = Duration.between(LocalDateTime.now(), hanChot).getSeconds();
        return Math.max(0L, seconds);
    }

    @PostMapping("/vietqr/webhook")
    public ResponseEntity<?> vietQrWebhook(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> body) {

        if (webhookApiKey != null && !webhookApiKey.isBlank()) {
            String expected = "Apikey " + webhookApiKey;
            if (!expected.equals(authHeader) && !webhookApiKey.equals(authHeader)) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid webhook key"));
            }
        }

        // SePay gui transferType = "in" cho tien vao, bo qua giao dich tien ra ("out")
        String transferType = Objects.toString(body.get("transferType"), "in");
        if ("out".equalsIgnoreCase(transferType)) {
            return ResponseEntity.ok(Map.of("success", true, "ignored", "outgoing transfer"));
        }

        String content = Objects.toString(body.get("content"), Objects.toString(body.get("description"), ""));
        long transferAmount = parseLongSafe(body.get("transferAmount"));
        if (transferAmount <= 0) {
            transferAmount = parseLongSafe(body.get("amount"));
        }

        Matcher matcher = Pattern.compile("DH(\\d+)", Pattern.CASE_INSENSITIVE).matcher(content);
        if (!matcher.find()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy mã đơn hàng DH{id} trong nội dung"));
        }

        Long maDonHang = Long.parseLong(matcher.group(1));
        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang).orElse(null);
        DonHang donHang = donHangRepository.findById(maDonHang).orElse(null);

        if (thanhToan == null || donHang == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Đơn hàng không tồn tại"));
        }

        // Khong xac nhan don da bi huy qua han 15 phut
        if (tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang) || donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Đơn hàng đã hết hạn thanh toán"));
        }

        if (transferAmount >= thanhToan.getSoTien().longValue()) {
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
    public ResponseEntity<?> vnPayIpn(@RequestParam Map<String, String> allParams) {
        return xuLyKetQuaVnPay(allParams, true);
    }

    @GetMapping("/vnpay/return")
    public ResponseEntity<?> vnPayReturn(@RequestParam Map<String, String> allParams) {
        return xuLyKetQuaVnPay(allParams, false);
    }

    @GetMapping(value = "/vnpay/return-page", produces = MediaType.TEXT_HTML_VALUE + ";charset=UTF-8")
    public ResponseEntity<String> vnPayReturnPage(@RequestParam Map<String, String> allParams) {
        ResponseEntity<?> result = xuLyKetQuaVnPay(allParams, false);
        @SuppressWarnings("unchecked")
        Map<String, Object> body = result.getBody() instanceof Map ? (Map<String, Object>) result.getBody() : Map.of();
        boolean success = Boolean.TRUE.equals(body.get("success"));
        String maDonHang = Objects.toString(body.get("maDonHang"), "");
        String message = Objects.toString(body.get("message"),
                success ? "Thanh toán VNPay thành công!" : "Giao dịch VNPay chưa hoàn tất.");
        long soTien = parseLongSafe(body.get("soTien"));

        String title = success ? "Thanh toán thành công" : "Thanh toán chưa hoàn tất";
        String color = success ? "#15803d" : "#dc2626";
        String bg = success ? "#f0fdf4" : "#fef2f2";
        String icon = success ? "&#10004;" : "&#10006;";
        String amountRow = soTien > 0
                ? String.format("<p style='margin:6px 0;color:#334155;'>Số tiền: <strong>%,d đ</strong></p>", soTien)
                : "";
        String orderRow = !maDonHang.isBlank()
                ? String.format("<p style='margin:6px 0;color:#334155;'>Mã đơn hàng: <strong>#%s</strong></p>", maDonHang)
                : "";

        String html = """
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
                """.formatted(title, bg, color, icon, title, escapeHtml(message), orderRow, amountRow);

        return ResponseEntity.ok(html);
    }

    private ResponseEntity<?> xuLyKetQuaVnPay(Map<String, String> params, boolean isIpn) {
        String secureHash = params.get("vnp_SecureHash");
        Map<String, String> fields = new TreeMap<>();
        for (Map.Entry<String, String> entry : params.entrySet()) {
            String key = entry.getKey();
            if (key != null && key.startsWith("vnp_")
                    && !"vnp_SecureHash".equals(key)
                    && !"vnp_SecureHashType".equals(key)) {
                fields.put(key, entry.getValue());
            }
        }

        String signData = buildHashData(fields);
        String calculatedHash = hmacSHA512(vnpHashSecret.trim(), signData);

        if (secureHash == null || !secureHash.equalsIgnoreCase(calculatedHash)) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "97", "Message", "Invalid Checksum")
                    : Map.of("success", false, "message", "Sai chữ ký xác thực VNPay (Checksum không khớp)."));
        }

        String txnRef = fields.get("vnp_TxnRef");
        String responseCode = fields.get("vnp_ResponseCode");
        String transactionStatus = fields.get("vnp_TransactionStatus");
        long vnpAmount = parseLongSafe(fields.get("vnp_Amount")) / 100;

        Long maDonHang = parseMaDonHangFromTxnRef(txnRef);
        if (maDonHang == null) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "01", "Message", "Order not found")
                    : Map.of("success", false, "message", "Mã giao dịch VNPay không hợp lệ."));
        }

        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang).orElse(null);
        DonHang donHang = donHangRepository.findById(maDonHang).orElse(null);

        if (thanhToan == null || donHang == null) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "01", "Message", "Order not found")
                    : Map.of("success", false, "message", "Không tìm thấy đơn hàng #" + maDonHang));
        }

        if (tuDongHuyDonQuaHanService.huyDonNeuQuaHan(donHang) || donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "02", "Message", "Order already cancelled")
                    : Map.of("success", false, "maDonHang", maDonHang, "soTien", vnpAmount,
                            "message", "Đơn hàng #" + maDonHang + " đã hết hạn thanh toán hoặc đã bị hủy."));
        }

        if ("00".equals(responseCode) && ("00".equals(transactionStatus) || transactionStatus == null || transactionStatus.isBlank())) {
            if (vnpAmount < thanhToan.getSoTien().longValue()) {
                return ResponseEntity.ok(isIpn
                        ? Map.of("RspCode", "04", "Message", "Invalid amount")
                        : Map.of("success", false, "maDonHang", maDonHang, "soTien", vnpAmount,
                                "message", "Số tiền thanh toán không khớp với giá trị đơn hàng."));
            }
            danhDauThanhCong(donHang, thanhToan);
            Map<String, Object> okResp = new LinkedHashMap<>();
            okResp.put("success", true);
            okResp.put("maDonHang", maDonHang);
            okResp.put("soTien", vnpAmount);
            okResp.put("trangThai", "THANH_CONG");
            okResp.put("message", "Thanh toán VNPay thành công cho đơn hàng #" + maDonHang);
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "00", "Message", "Confirm Success")
                    : okResp);
        }

        Map<String, Object> failResp = new LinkedHashMap<>();
        failResp.put("success", false);
        failResp.put("maDonHang", maDonHang);
        failResp.put("soTien", vnpAmount);
        failResp.put("responseCode", responseCode != null ? responseCode : "");
        failResp.put("message", moTaMaLoiVnPay(responseCode));
        return ResponseEntity.ok(isIpn
                ? Map.of("RspCode", "00", "Message", "Recorded")
                : failResp);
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

    private String buildVnPayUrl(Long maDonHang, long soTien, String orderInfo, String ipAddr, String returnUrl) {
        Map<String, String> vnpParams = new TreeMap<>();
        vnpParams.put("vnp_Version", "2.1.0");
        vnpParams.put("vnp_Command", "pay");
        vnpParams.put("vnp_TmnCode", vnpTmnCode.trim());
        vnpParams.put("vnp_Amount", String.valueOf(soTien * 100));
        vnpParams.put("vnp_CurrCode", "VND");
        // Them timestamp de cho phep thanh toan lai cung 1 don hang khong bi trung vnp_TxnRef
        vnpParams.put("vnp_TxnRef", maDonHang + "_" + System.currentTimeMillis());
        vnpParams.put("vnp_OrderInfo", orderInfo);
        vnpParams.put("vnp_OrderType", "other");
        vnpParams.put("vnp_Locale", "vn");
        vnpParams.put("vnp_ReturnUrl", returnUrl);
        vnpParams.put("vnp_IpAddr", ipAddr);

        TimeZone vnTz = TimeZone.getTimeZone("Asia/Ho_Chi_Minh");
        Calendar cld = Calendar.getInstance(vnTz);
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(vnTz);
        vnpParams.put("vnp_CreateDate", formatter.format(cld.getTime()));

        cld.add(Calendar.MINUTE, 15);
        vnpParams.put("vnp_ExpireDate", formatter.format(cld.getTime()));

        // Theo chuan VNPay v2.1.0: ca hashData va queryUrl deu phai URL-encode gia tri bang US_ASCII
        String hashData = buildHashData(vnpParams);
        String vnpSecureHash = hmacSHA512(vnpHashSecret.trim(), hashData);
        String queryUrl = buildQueryString(vnpParams, true);

        return vnpPayUrl.trim() + "?" + queryUrl + "&vnp_SecureHash=" + vnpSecureHash;
    }

    private String buildHashData(Map<String, String> params) {
        List<String> keys = new ArrayList<>(params.keySet());
        Collections.sort(keys);
        StringBuilder sb = new StringBuilder();
        for (String key : keys) {
            String val = params.get(key);
            if (val != null && !val.isEmpty()) {
                if (sb.length() > 0) sb.append('&');
                sb.append(key);
                sb.append('=');
                sb.append(URLEncoder.encode(val, StandardCharsets.US_ASCII));
            }
        }
        return sb.toString();
    }

    private String buildQueryString(Map<String, String> params, boolean encodeValue) {
        List<String> keys = new ArrayList<>(params.keySet());
        Collections.sort(keys);
        StringBuilder sb = new StringBuilder();
        for (String key : keys) {
            String val = params.get(key);
            if (val != null && !val.isEmpty()) {
                if (sb.length() > 0) sb.append('&');
                sb.append(URLEncoder.encode(key, StandardCharsets.US_ASCII));
                sb.append('=');
                sb.append(encodeValue ? URLEncoder.encode(val, StandardCharsets.US_ASCII) : val);
            }
        }
        return sb.toString();
    }

    private String resolveReturnUrl(String customReturnUrl) {
        if (customReturnUrl != null) {
            String trimmed = customReturnUrl.trim();
            if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
                return trimmed;
            }
        }
        return vnpReturnUrl.trim();
    }

    private Long parseMaDonHangFromTxnRef(String txnRef) {
        if (txnRef == null || txnRef.isBlank()) return null;
        String prefix = txnRef.split("_")[0].trim();
        try {
            return Long.parseLong(prefix);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String moTaMaLoiVnPay(String code) {
        if (code == null || code.isBlank()) return "Giao dịch VNPay chưa hoàn tất.";
        return switch (code) {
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
            default -> "Giao dịch VNPay thất bại (Mã lỗi: " + code + ").";
        };
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private String hmacSHA512(String key, String data) {
        try {
            Mac hmac512 = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            hmac512.init(secretKey);
            byte[] bytes = hmac512.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hash = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                hash.append(String.format("%02x", b));
            }
            return hash.toString();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi ký HMAC-SHA512 VNPay", e);
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isBlank()) {
            ip = ip.split(",")[0].trim();
        } else {
            ip = request.getRemoteAddr();
        }
        // VNPay yeu cau dia chi IPv4 hop le; chuyen IPv6 localhost ve 127.0.0.1
        if (ip == null || ip.isBlank() || ip.contains(":")) {
            return "127.0.0.1";
        }
        return ip;
    }

    private long parseLongSafe(Object obj) {
        if (obj == null) return 0L;
        try {
            return Long.parseLong(obj.toString().replaceAll("[^0-9-]", ""));
        } catch (NumberFormatException e) {
            return 0L;
        }
    }
}