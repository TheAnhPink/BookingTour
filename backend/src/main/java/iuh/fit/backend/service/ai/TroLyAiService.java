package iuh.fit.backend.service.ai;

import iuh.fit.backend.dto.request.ai.HoiTroLyAiRequest;
import iuh.fit.backend.dto.response.ai.PhanHoiTroLyAiResponse;
import iuh.fit.backend.dto.response.TourDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Service xu ly tro ly chat AI su dung Spring AI ChatClient ket hop RAG (KhoVectorRagService).
 * Ho tro tro chuyen thong thuong, hoi dap chinh sach/khuyen mai, tim tour va kiem tra dang nhap khi dat tour.
 */
@Service
public class TroLyAiService {

    private static final Logger log = LoggerFactory.getLogger(TroLyAiService.class);
    private static final Pattern BO_DAU_TIENG_VIET = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern MAU_GIA_TRIEU = Pattern.compile("(?:duoi|<=|<|toi da|khoang)\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:trieu|tr)");

    private final ChatClient chatClient;
    private final KhoVectorRagService khoVectorRagService;

    public TroLyAiService(ChatClient.Builder chatClientBuilder, KhoVectorRagService khoVectorRagService) {
        this.chatClient = chatClientBuilder.build();
        this.khoVectorRagService = khoVectorRagService;
    }

    public PhanHoiTroLyAiResponse traLoiTinNhan(HoiTroLyAiRequest yeuCau) {
        String noiDungKhach = yeuCau != null && yeuCau.getMessage() != null
                ? yeuCau.getMessage().trim()
                : "";
        boolean daDangNhap = yeuCau != null && Boolean.TRUE.equals(yeuCau.getDaDangNhap());

        if (noiDungKhach.isEmpty()) {
            return new PhanHoiTroLyAiResponse("Bạn hãy nhập câu hỏi nhé!", Collections.emptyList(), false);
        }

        String cauKhongDau = boDauVaThuong(noiDungKhach);

        // Phan loai y dinh cau hoi de tranh luc nao cung gioi thieu tour
        boolean hoiDatTour = coChuaTuKhoa(cauKhongDau,
                "dat tour", "muon dat", "book tour", "chot tour", "dang ky tour",
                "dat chuyen", "dat ngay", "dat ve", "mua tour", "book ngay");
        boolean hoiKhuyenMai = coChuaTuKhoa(cauKhongDau,
                "khuyen mai", "uu dai", "giam gia", "voucher", "deal", "ma giam");
        boolean hoiChinhSach = coChuaTuKhoa(cauKhongDau,
                "chinh sach", "huy tour", "phi huy", "doi lich", "doi tour", "phi doi",
                "hoan tien", "thanh toan", "vietqr", "vnpay", "than thiet",
                "tre em", "em be", "cccd", "ho chieu", "hotline", "lien he", "quy dinh");
        boolean hoiChaoHoi = coChuaTuKhoa(cauKhongDau,
                "xin chao", "chao ban", "hello", "hi", "alo", "hey", "cam on", "thank", "ban la ai");

        // Neu khach nhan cau ngan noi tiep ("cho t xem", "dau", "xem di", "dat di"...) thi ket hop ngu canh cau truoc do
        String cauTruocCuaKhach = layCauTruocCuaKhach(yeuCau != null ? yeuCau.getHistory() : null);
        boolean laCauNoiTiep = cauKhongDau.length() <= 25 && coChuaTuKhoa(cauKhongDau,
                "xem", "dau", "gui", "chi tiet", "gia", "them", "nua", "dat", "chon", "ok", "co");
        String chuoiTimKiem = (laCauNoiTiep && !cauTruocCuaKhach.isEmpty())
                ? cauTruocCuaKhach + " " + noiDungKhach
                : noiDungKhach;
        String chuoiTimKiemKhongDau = boDauVaThuong(chuoiTimKiem);

        // Loai bo cum "huy tour", "doi tour" truoc khi kiem tra co phai dang tim tour hay khong
        String cauDaLocChinhSach = chuoiTimKiemKhongDau
                .replace("huy tour", "")
                .replace("doi tour", "")
                .replace("chinh sach tour", "");

        boolean hoiTimTour = hoiDatTour || coChuaTuKhoa(cauDaLocChinhSach,
                "tim tour", "goi y tour", "tu van tour", "tour nao", "co tour", "tour",
                "diem den", "di choi", "nghi duong", "du lich", "bien", "nui",
                "da nang", "phu quoc", "ha long", "sapa", "nha trang", "da lat", "quy nhon",
                "hue", "hoi an", "ha noi", "mien tay", "chau au", "nhat ban", "han quoc",
                "thai lan", "singapore", "trieu", "ngan sach", "lich khoi hanh", "con cho");

        boolean canDangNhapDeDat = hoiDatTour && !daDangNhap;

        // 1. Chi truy xuat tour khi khach thuc su hoi tim tour hoac muon dat tour
        List<TourDTO> danhSachTourGoiY = new ArrayList<>();
        List<KhoVectorRagService.KetQuaTimKiemVector> ketQuaTour = Collections.emptyList();
        BigDecimal nganSachToiDa = trichXuatNganSachToiDa(chuoiTimKiemKhongDau);

        if (hoiTimTour) {
            ketQuaTour = khoVectorRagService.timKiemTheoLoai(chuoiTimKiem, "TOUR", 5);

            danhSachTourGoiY = ketQuaTour.stream()
                    .map(kq -> kq.getTaiLieu().getThongTinTour())
                    .filter(Objects::nonNull)
                    .filter(t -> nganSachToiDa == null || t.getGiaNguoiLon() == null || t.getGiaNguoiLon().compareTo(nganSachToiDa) <= 0)
                    .limit(3)
                    .collect(Collectors.toList());

            // Neu khach hoi chung chung "goi y tour" ma chua trung tu khoa dia diem, lay vai tour noi bat
            if (danhSachTourGoiY.isEmpty()) {
                danhSachTourGoiY = khoVectorRagService.layTaiLieuTheoLoai("TOUR", 6).stream()
                        .map(KhoVectorRagService.TaiLieuVector::getThongTinTour)
                        .filter(Objects::nonNull)
                        .filter(t -> nganSachToiDa == null || t.getGiaNguoiLon() == null || t.getGiaNguoiLon().compareTo(nganSachToiDa) <= 0)
                        .limit(3)
                        .collect(Collectors.toList());
            }
        }

        // 2. Ghep ngu canh RAG dung theo y dinh (khong nhoi tour vao cau hoi binh thuong)
        List<String> cacDoanNguCanh = new ArrayList<>();
        Set<String> daThemMa = new HashSet<>();

        if (hoiChinhSach) {
            List<KhoVectorRagService.KetQuaTimKiemVector> ketQuaChinhSach =
                    khoVectorRagService.timKiemTheoLoai(noiDungKhach, "POLICY", 3);
            for (KhoVectorRagService.KetQuaTimKiemVector tl : ketQuaChinhSach) {
                if (daThemMa.add(tl.getTaiLieu().getMaTaiLieu())) {
                    cacDoanNguCanh.add("[POLICY] " + tl.getTaiLieu().getNoiDung());
                }
            }
            if (ketQuaChinhSach.isEmpty()) {
                for (KhoVectorRagService.TaiLieuVector tl : khoVectorRagService.layTaiLieuTheoLoai("POLICY", 3)) {
                    if (daThemMa.add(tl.getMaTaiLieu())) {
                        cacDoanNguCanh.add("[POLICY] " + tl.getNoiDung());
                    }
                }
            }
        }

        if (hoiKhuyenMai) {
            for (KhoVectorRagService.TaiLieuVector tlKm : khoVectorRagService.layTaiLieuTheoLoai("PROMO", 5)) {
                if (daThemMa.add(tlKm.getMaTaiLieu())) {
                    cacDoanNguCanh.add("[PROMO] " + tlKm.getNoiDung());
                }
            }
        }

        if (hoiTimTour) {
            for (KhoVectorRagService.KetQuaTimKiemVector kq : ketQuaTour.stream().limit(3).toList()) {
                if (daThemMa.add(kq.getTaiLieu().getMaTaiLieu())) {
                    cacDoanNguCanh.add("[TOUR] " + kq.getTaiLieu().getNoiDung());
                }
            }
            for (TourDTO tour : danhSachTourGoiY) {
                String ma = "tour-" + tour.getMaTour();
                if (daThemMa.add(ma)) {
                    cacDoanNguCanh.add("[TOUR] Tour #" + tour.getMaTour() + ": " + tour.getTenTour()
                            + " - Điểm đến: " + tour.getDiemDen()
                            + " - Giá: " + tour.getGiaNguoiLon() + " đ");
                }
            }
        }

        String nguCanhTruyXuat = cacDoanNguCanh.isEmpty()
                ? "(Không cần tài liệu nội bộ — hãy trả lời tự nhiên như trợ lý AI thông thường)"
                : String.join("\n\n", cacDoanNguCanh);

        String lichSuHoiThoai = ghepLichSuHoiThoai(yeuCau != null ? yeuCau.getHistory() : null);
        String tenKhach = (yeuCau != null && yeuCau.getTenNguoiDung() != null && !yeuCau.getTenNguoiDung().isBlank())
                ? yeuCau.getTenNguoiDung().trim()
                : "";
        String trangThaiDangNhap = daDangNhap
                ? "KHÁCH ĐÃ ĐĂNG NHẬP" + (!tenKhach.isEmpty() ? " với tên: " + tenKhach : "") + " (có thể đặt tour ngay)."
                : "KHÁCH CHƯA ĐĂNG NHẬP (chỉ xem tour và thêm vào giỏ hàng, KHÔNG được đặt tour trước khi đăng nhập).";

        String chiDanHeThong = """
                Bạn là trợ lý ảo thân thiện của ứng dụng Booking Tour (Nhóm 03 - IUH).
                Nguyên tắc trả lời bắt buộc:
                - Trả lời bằng tiếng Việt tự nhiên, ngắn gọn (2 đến 5 câu), đi thẳng vào câu hỏi của khách.
                - KHÔNG dùng ký tự markdown như **, *, # (chỉ viết chữ thường sạch sẽ, dùng dấu gạch đầu dòng - nếu liệt kê).
                - TUYỆT ĐỐI KHÔNG tự bịa tên tour, lịch trình hay giá tour không có trong NGỮ CẢNH DỮ LIỆU HỆ THỐNG.
                - Nếu khách trò chuyện thông thường, chào hỏi, hỏi kiến thức chung hoặc đời thường: trả lời tự nhiên như trợ lý AI bình thường, KHÔNG tự ý giới thiệu tour.
                - Nếu khách hỏi chính sách hoặc khuyến mãi: trả lời chính xác theo NGỮ CẢNH DỮ LIỆU HỆ THỐNG.
                - Khi có tour phù hợp trong ngữ cảnh: giới thiệu ngắn gọn đúng tên và giá từ ngữ cảnh, rồi nhắc khách bấm nút "Xem chi tiết" hoặc "Đặt ngay" trên thẻ tour ngay bên dưới.
                - Nếu khách muốn ĐẶT TOUR mà trạng thái là CHƯA ĐĂNG NHẬP: nhắc khách cần đăng nhập tài khoản trước mới đặt được tour (chưa đăng nhập chỉ xem và thêm vào giỏ hàng), và hướng dẫn bấm nút "Đăng nhập ngay" bên dưới.
                """;

        String noiDungGuiAi = """
                TRẠNG THÁI TÀI KHOẢN KHÁCH:
                %s

                NGỮ CẢNH DỮ LIỆU HỆ THỐNG (RAG):
                %s

                LỊCH SỬ HỘI THOẠI GẦN ĐÂY:
                %s

                CÂU HỎI HIỆN TẠI CỦA KHÁCH:
                %s
                """.formatted(trangThaiDangNhap, nguCanhTruyXuat, lichSuHoiThoai, noiDungKhach);

        try {
            String cauTraLoi = CompletableFuture.supplyAsync(() ->
                    chatClient.prompt()
                            .system(chiDanHeThong)
                            .user(noiDungGuiAi)
                            .call()
                            .content()
            ).get(12, TimeUnit.SECONDS);

            if (cauTraLoi == null || cauTraLoi.isBlank()) {
                cauTraLoi = taoCauTraLoiDuPhong(
                        noiDungKhach, canDangNhapDeDat, hoiChaoHoi, hoiKhuyenMai, hoiChinhSach, danhSachTourGoiY
                );
            }
            // Bo ky tu markdown ** neu mo hinh van chen vao de hien thi dep tren app
            String sachMarkdown = cauTraLoi.replace("**", "").trim();
            return new PhanHoiTroLyAiResponse(sachMarkdown, danhSachTourGoiY, canDangNhapDeDat);
        } catch (Exception e) {
            log.warn("Loi goi Gemini AI (hoac qua 12s): {}", e.getMessage());
            String duPhong = taoCauTraLoiDuPhong(
                    noiDungKhach, canDangNhapDeDat, hoiChaoHoi, hoiKhuyenMai, hoiChinhSach, danhSachTourGoiY
            );
            return new PhanHoiTroLyAiResponse(duPhong, danhSachTourGoiY, canDangNhapDeDat);
        }
    }

    private String layCauTruocCuaKhach(List<HoiTroLyAiRequest.TinNhanLichSu> lichSu) {
        if (lichSu == null || lichSu.isEmpty()) return "";
        for (int i = lichSu.size() - 1; i >= 0; i--) {
            HoiTroLyAiRequest.TinNhanLichSu tin = lichSu.get(i);
            if (tin != null && "user".equalsIgnoreCase(tin.getRole())
                    && tin.getContent() != null && !tin.getContent().isBlank()) {
                return tin.getContent().trim();
            }
        }
        return "";
    }

    private String ghepLichSuHoiThoai(List<HoiTroLyAiRequest.TinNhanLichSu> lichSu) {
        if (lichSu == null || lichSu.isEmpty()) return "(Chưa có)";
        int batDau = Math.max(0, lichSu.size() - 6);
        StringBuilder sb = new StringBuilder();
        for (int i = batDau; i < lichSu.size(); i++) {
            HoiTroLyAiRequest.TinNhanLichSu tin = lichSu.get(i);
            if (tin == null || tin.getContent() == null || tin.getContent().isBlank()) continue;
            String vaiTro = "assistant".equalsIgnoreCase(tin.getRole()) ? "Trợ lý" : "Khách";
            sb.append(vaiTro).append(": ").append(tin.getContent().trim()).append("\n");
        }
        return sb.isEmpty() ? "(Chưa có)" : sb.toString();
    }

    private String taoCauTraLoiDuPhong(
            String noiDungKhach,
            boolean canDangNhapDeDat,
            boolean hoiChaoHoi,
            boolean hoiKhuyenMai,
            boolean hoiChinhSach,
            List<TourDTO> danhSachTourGoiY
    ) {
        if (canDangNhapDeDat) {
            return "Để đặt tour, bạn vui lòng đăng nhập tài khoản trước nhé! Khi chưa đăng nhập, bạn vẫn có thể xem chi tiết tour và thêm vào giỏ hàng trước. Bấm nút \"Đăng nhập ngay\" bên dưới để đăng nhập nha.";
        }
        if (hoiChinhSach) {
            List<KhoVectorRagService.KetQuaTimKiemVector> chinhSach =
                    khoVectorRagService.timKiemTheoLoai(noiDungKhach, "POLICY", 2);
            if (!chinhSach.isEmpty()) {
                return chinhSach.stream()
                        .map(k -> k.getTaiLieu().getNoiDung())
                        .collect(Collectors.joining("\n\n"));
            }
        }
        if (hoiKhuyenMai) {
            List<KhoVectorRagService.TaiLieuVector> khuyenMai = khoVectorRagService.layTaiLieuTheoLoai("PROMO", 3);
            if (!khuyenMai.isEmpty()) {
                return "Hiện hệ thống đang có các ưu đãi sau:\n"
                        + khuyenMai.stream().map(d -> "- " + d.getNoiDung()).collect(Collectors.joining("\n"));
            }
            return "Hiện tại chưa có chương trình khuyến mãi nào đang mở. Bạn có thể xem thêm ở tab Khuyến mãi nhé!";
        }
        if (!danhSachTourGoiY.isEmpty()) {
            return "Mình tìm thấy " + danhSachTourGoiY.size()
                    + " tour phù hợp với yêu cầu của bạn. Bạn có thể bấm vào thẻ tour bên dưới để xem chi tiết nhé!";
        }
        if (hoiChaoHoi) {
            return "Chào bạn! Mình có thể giúp gì cho bạn hôm nay? Bạn cứ trò chuyện thoải mái hoặc hỏi mình về chính sách, khuyến mãi hay tìm tour du lịch nhé.";
        }
        return "Mình đã nhận được câu hỏi của bạn. Hiện kết nối tới mô hình AI đang tạm gián đoạn, bạn có thể thử hỏi lại sau giây lát hoặc hỏi về tour, khuyến mãi, chính sách của hệ thống nhé!";
    }

    private BigDecimal trichXuatNganSachToiDa(String cauKhongDau) {
        Matcher khop = MAU_GIA_TRIEU.matcher(cauKhongDau);
        if (khop.find()) {
            try {
                double soTrieu = Double.parseDouble(khop.group(1).replace(',', '.'));
                return BigDecimal.valueOf((long) (soTrieu * 1_000_000L));
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    private boolean coChuaTuKhoa(String vanBan, String... tuKhoa) {
        for (String tu : tuKhoa) {
            if (vanBan.contains(tu)) return true;
        }
        return false;
    }

    private String boDauVaThuong(String vanBan) {
        String s = Normalizer.normalize(vanBan.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return BO_DAU_TIENG_VIET.matcher(s).replaceAll("").replace('đ', 'd');
    }
}
