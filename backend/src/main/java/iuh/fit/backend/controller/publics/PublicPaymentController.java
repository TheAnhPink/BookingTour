package iuh.fit.backend.controller.publics;

import iuh.fit.backend.entity.*;
import iuh.fit.backend.repository.DonHangRepository;
import iuh.fit.backend.repository.ThanhToanRepository;
import iuh.fit.backend.service.TuDongHuyDonQuaHanService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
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
            String paymentUrl = buildVnPayUrl(maDonHang, soTien, noiDung, getClientIp(request));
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

    private ResponseEntity<?> xuLyKetQuaVnPay(Map<String, String> params, boolean isIpn) {
        String secureHash = params.get("vnp_SecureHash");
        Map<String, String> fields = new TreeMap<>(params);
        fields.remove("vnp_SecureHash");
        fields.remove("vnp_SecureHashType");

        String signData = buildQueryString(fields, false);
        String calculatedHash = hmacSHA512(vnpHashSecret, signData);

        if (secureHash == null || !secureHash.equalsIgnoreCase(calculatedHash)) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "97", "Message", "Invalid Checksum")
                    : Map.of("success", false, "message", "Sai chữ ký VNPay"));
        }

        String txnRef = fields.get("vnp_TxnRef");
        String responseCode = fields.get("vnp_ResponseCode");
        String transactionStatus = fields.get("vnp_TransactionStatus");
        long vnpAmount = parseLongSafe(fields.get("vnp_Amount")) / 100;

        Long maDonHang = Long.parseLong(txnRef);
        ThanhToan thanhToan = thanhToanRepository.findTopByDonHang_MaDonHangOrderByThoiGianDesc(maDonHang).orElse(null);
        DonHang donHang = donHangRepository.findById(maDonHang).orElse(null);

        if (thanhToan == null || donHang == null) {
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "01", "Message", "Order not found")
                    : Map.of("success", false, "message", "Không tìm thấy đơn hàng"));
        }

        if ("00".equals(responseCode) && "00".equals(transactionStatus) && vnpAmount >= thanhToan.getSoTien().longValue()) {
            danhDauThanhCong(donHang, thanhToan);
            return ResponseEntity.ok(isIpn
                    ? Map.of("RspCode", "00", "Message", "Confirm Success")
                    : Map.of("success", true, "maDonHang", maDonHang, "trangThai", "THANH_CONG"));
        }

        return ResponseEntity.ok(isIpn
                ? Map.of("RspCode", "00", "Message", "Recorded")
                : Map.of("success", false, "maDonHang", maDonHang, "responseCode", responseCode));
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

    private String buildVnPayUrl(Long maDonHang, long soTien, String orderInfo, String ipAddr) {
        Map<String, String> vnpParams = new TreeMap<>();
        vnpParams.put("vnp_Version", "2.1.0");
        vnpParams.put("vnp_Command", "pay");
        vnpParams.put("vnp_TmnCode", vnpTmnCode);
        vnpParams.put("vnp_Amount", String.valueOf(soTien * 100));
        vnpParams.put("vnp_CurrCode", "VND");
        vnpParams.put("vnp_TxnRef", String.valueOf(maDonHang));
        vnpParams.put("vnp_OrderInfo", orderInfo);
        vnpParams.put("vnp_OrderType", "other");
        vnpParams.put("vnp_Locale", "vn");
        vnpParams.put("vnp_ReturnUrl", vnpReturnUrl);
        vnpParams.put("vnp_IpAddr", ipAddr);

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        vnpParams.put("vnp_CreateDate", formatter.format(cld.getTime()));

        cld.add(Calendar.MINUTE, 15);
        vnpParams.put("vnp_ExpireDate", formatter.format(cld.getTime()));

        String hashData = buildQueryString(vnpParams, false);
        String vnpSecureHash = hmacSHA512(vnpHashSecret, hashData);
        String queryUrl = buildQueryString(vnpParams, true);

        return vnpPayUrl + "?" + queryUrl + "&vnp_SecureHash=" + vnpSecureHash;
    }

    private String buildQueryString(Map<String, String> params, boolean encodeValue) {
        List<String> keys = new ArrayList<>(params.keySet());
        Collections.sort(keys);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < keys.size(); i++) {
            String key = keys.get(i);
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
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "127.0.0.1";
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