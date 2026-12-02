package iuh.fit.backend.service.ai;

import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.entity.KhuyenMai;
import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.entity.LoaiGiamGia;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.repository.KhuyenMaiRepository;
import iuh.fit.backend.repository.TourRepository;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Kho luu tru vector trong bo nho phuc vu RAG cho tro ly AI.
 * Chuyen tai lieu chinh sach, danh sach tour va khuyen mai trong CSDL thanh vector TF-IDF
 * va dung do tuong dong Cosine de tim ngu canh phu hop.
 */
@Service
@RequiredArgsConstructor
public class KhoVectorRagService {

    private static final long THOI_GIAN_LAM_MOI_MS = 15 * 60 * 1000L; // Tu cap nhat lai sau 15 phut
    private static final Pattern BO_DAU_TIENG_VIET = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final DateTimeFormatter DINH_DANG_NGAY = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Set<String> TU_DUNG_TIENG_VIET = Set.of(
            "tour", "du", "lich", "cua", "cho", "voi", "nhung", "cac", "nay", "duoc",
            "khong", "mot", "hai", "ba", "co", "la", "va", "tai", "tu", "den", "gia",
            "re", "dat", "duoi", "tren", "trieu", "tr", "ngan", "sach", "tim", "goi",
            "xem", "nao", "toi", "minh", "ban", "em", "anh", "chi", "nha", "nhe"
    );

    private final TourRepository tourRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;

    private volatile List<TaiLieuVector> danhSachTaiLieu = Collections.emptyList();
    private volatile Map<String, Double> bangIdf = Collections.emptyMap();
    private volatile long thoiDiemCapNhatCuoi = 0L;

    @Getter
    public static class TaiLieuVector {
        private final String maTaiLieu;
        private final String loaiTaiLieu; // POLICY, TOUR, PROMO
        private final String noiDung;
        private final TourDTO thongTinTour;
        private final Map<String, Double> vector;

        public TaiLieuVector(String maTaiLieu, String loaiTaiLieu, String noiDung, TourDTO thongTinTour, Map<String, Double> vector) {
            this.maTaiLieu = maTaiLieu;
            this.loaiTaiLieu = loaiTaiLieu;
            this.noiDung = noiDung;
            this.thongTinTour = thongTinTour;
            this.vector = vector;
        }
    }

    @Getter
    public static class KetQuaTimKiemVector {
        private final TaiLieuVector taiLieu;
        private final double diemTuongDong;

        public KetQuaTimKiemVector(TaiLieuVector taiLieu, double diemTuongDong) {
            this.taiLieu = taiLieu;
            this.diemTuongDong = diemTuongDong;
        }
    }

    // Dam bao chi muc vector da duoc nap va con moi
    @Transactional(readOnly = true)
    public synchronized void damBaoDaNapChiMuc() {
        long hienTai = System.currentTimeMillis();
        if (danhSachTaiLieu.isEmpty() || (hienTai - thoiDiemCapNhatCuoi) > THOI_GIAN_LAM_MOI_MS) {
            xayDungLaiChiMucNoiBo();
        }
    }

    @Transactional(readOnly = true)
    public synchronized void xayDungLaiChiMuc() {
        xayDungLaiChiMucNoiBo();
    }

    private void xayDungLaiChiMucNoiBo() {
        List<TaiLieuTho> danhSachTho = new ArrayList<>();

        // 1. Doc file chinh sach du lich va tach thanh tung doan
        napTaiLieuChinhSach(danhSachTho);

        // 2. Nap danh sach tour dang mo tu CSDL
        List<Tour> danhSachTour = tourRepository.findAll();
        NumberFormat dinhDangTien = NumberFormat.getInstance(Locale.forLanguageTag("vi-VN"));
        LocalDateTime hienTai = LocalDateTime.now();

        for (Tour tour : danhSachTour) {
            if (Boolean.FALSE.equals(tour.getTrangThai())) continue;

            String tenLoai = tour.getLoaiTour() != null ? tour.getLoaiTour().getTenLoai() : "";
            String giaNguoiLon = tour.getGiaNguoiLon() != null ? dinhDangTien.format(tour.getGiaNguoiLon()) + " đ" : "Liên hệ";
            String giaTreEm = tour.getGiaTreEm() != null ? dinhDangTien.format(tour.getGiaTreEm()) + " đ" : "";

            StringBuilder noiDungTour = new StringBuilder();
            noiDungTour.append("Tour #").append(tour.getMaTour()).append(": ").append(tour.getTenTour()).append(". ");
            noiDungTour.append("Điểm đến: ").append(tour.getDiemDen() != null ? tour.getDiemDen() : "").append(". ");
            if (!tenLoai.isBlank()) noiDungTour.append("Loại tour: ").append(tenLoai).append(". ");
            if (tour.getThoiLuong() != null) noiDungTour.append("Thời lượng: ").append(tour.getThoiLuong()).append(". ");
            if (tour.getPhuongTien() != null) noiDungTour.append("Phương tiện: ").append(tour.getPhuongTien()).append(". ");
            noiDungTour.append("Giá người lớn: ").append(giaNguoiLon).append(". ");
            if (!giaTreEm.isBlank()) noiDungTour.append("Giá trẻ em: ").append(giaTreEm).append(". ");
            if (tour.getMoTa() != null && !tour.getMoTa().isBlank()) {
                String moTaNgan = tour.getMoTa().length() > 260
                        ? tour.getMoTa().substring(0, 260) + "..."
                        : tour.getMoTa();
                noiDungTour.append("Mô tả: ").append(moTaNgan);
            }

            TourDTO tourDto = new TourDTO(
                    tour.getMaTour(),
                    tour.getTenTour(),
                    tour.getDiemDen(),
                    tour.getGiaNguoiLon(),
                    tour.getHinhAnhChinh(),
                    tenLoai
            );
            danhSachTho.add(new TaiLieuTho("tour-" + tour.getMaTour(), "TOUR", noiDungTour.toString(), tourDto));
        }

        // 3. Nap danh sach khuyen mai dang co hieu luc tu CSDL
        List<KhuyenMai> danhSachKhuyenMai = khuyenMaiRepository
                .findByTrangThaiTrueAndNgayKetThucAfter(hienTai)
                .stream()
                .filter(KhuyenMai::kiemTraHieuLuc)
                .toList();

        for (KhuyenMai km : danhSachKhuyenMai) {
            String mucGiam = km.getLoaiGiamGia() == LoaiGiamGia.PHAN_TRAM
                    ? km.getGiaTriGiam() + "%"
                    : dinhDangTien.format(km.getGiaTriGiam()) + " đ";
            String giamToiDa = km.getGiamToiDa() != null
                    ? " (giảm tối đa " + dinhDangTien.format(km.getGiamToiDa()) + " đ)"
                    : "";
            String hanSuDung = km.getNgayKetThuc() != null ? km.getNgayKetThuc().format(DINH_DANG_NGAY) : "";
            int soLuotConLai = (km.getSoLuongToiDa() != null ? km.getSoLuongToiDa() : 0)
                    - (km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0);

            String noiDungKm = "Khuyến mãi mã #" + km.getMaKhuyenMai() + ": " + km.getTenChuongTrinh()
                    + ". Mức giảm: " + mucGiam + giamToiDa
                    + ". Hạn sử dụng đến: " + hanSuDung
                    + ". Còn lại " + Math.max(0, soLuotConLai) + " lượt sử dụng. "
                    + (km.getMoTa() != null ? km.getMoTa() : "");

            danhSachTho.add(new TaiLieuTho("promo-" + km.getMaKhuyenMai(), "PROMO", noiDungKm, null));
        }

        // 4. Tinh IDF va chuyen tung tai lieu thanh vector chuan hoa
        List<List<String>> danhSachTuKhoa = new ArrayList<>();
        Map<String, Integer> tanSuatTaiLieu = new HashMap<>();

        for (TaiLieuTho taiLieu : danhSachTho) {
            List<String> tuKhoa = tachTu(taiLieu.noiDung);
            danhSachTuKhoa.add(tuKhoa);
            Set<String> tuKhoaDuyNhat = new HashSet<>(tuKhoa);
            for (String tu : tuKhoaDuyNhat) {
                tanSuatTaiLieu.merge(tu, 1, Integer::sum);
            }
        }

        int tongTaiLieu = Math.max(1, danhSachTho.size());
        Map<String, Double> bangIdfMoi = new HashMap<>();
        for (Map.Entry<String, Integer> entry : tanSuatTaiLieu.entrySet()) {
            double idf = Math.log((tongTaiLieu + 1.0) / (entry.getValue() + 1.0)) + 1.0;
            bangIdfMoi.put(entry.getKey(), idf);
        }

        List<TaiLieuVector> danhSachMoi = new ArrayList<>();
        for (int i = 0; i < danhSachTho.size(); i++) {
            TaiLieuTho tho = danhSachTho.get(i);
            Map<String, Double> vector = taoVectorTfIdf(danhSachTuKhoa.get(i), bangIdfMoi);
            danhSachMoi.add(new TaiLieuVector(tho.maTaiLieu, tho.loaiTaiLieu, tho.noiDung, tho.thongTinTour, vector));
        }

        this.bangIdf = bangIdfMoi;
        this.danhSachTaiLieu = danhSachMoi;
        this.thoiDiemCapNhatCuoi = System.currentTimeMillis();
    }

    private void napTaiLieuChinhSach(List<TaiLieuTho> danhSachTho) {
        try {
            ClassPathResource taiNguyen = new ClassPathResource("documents/chinh-sach-du-lich.txt");
            String toanBoNoiDung = new String(taiNguyen.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            String[] cacDoan = toanBoNoiDung.split("\\r?\\n\\s*\\r?\\n");
            int thuTu = 1;
            for (String doan : cacDoan) {
                String noiDungSach = doan.trim();
                if (!noiDungSach.isEmpty()) {
                    danhSachTho.add(new TaiLieuTho("policy-" + thuTu++, "POLICY", noiDungSach, null));
                }
            }
        } catch (Exception e) {
            // Khong lam dung he thong neu thieu file tai lieu
        }
    }

    // Tim Top-K tai lieu tuong dong nhat theo Cosine Similarity
    @Transactional(readOnly = true)
    public List<KetQuaTimKiemVector> timKiem(String cauHoi, int soLuongToiDa) {
        damBaoDaNapChiMuc();
        if (cauHoi == null || cauHoi.isBlank()) return Collections.emptyList();

        Map<String, Double> vectorCauHoi = taoVectorTfIdf(tachTu(cauHoi), this.bangIdf);
        if (vectorCauHoi.isEmpty()) return Collections.emptyList();

        return danhSachTaiLieu.stream()
                .map(tl -> new KetQuaTimKiemVector(tl, tinhDoTuongDongCosine(vectorCauHoi, tl.getVector())))
                .filter(kq -> kq.getDiemTuongDong() > 0.0)
                .sorted(Comparator.comparingDouble(KetQuaTimKiemVector::getDiemTuongDong).reversed())
                .limit(soLuongToiDa)
                .toList();
    }

    // Tim Top-K theo loai tai lieu cu the (POLICY, TOUR, PROMO)
    @Transactional(readOnly = true)
    public List<KetQuaTimKiemVector> timKiemTheoLoai(String cauHoi, String loaiTaiLieu, int soLuongToiDa) {
        damBaoDaNapChiMuc();
        if (cauHoi == null || cauHoi.isBlank()) return Collections.emptyList();

        Map<String, Double> vectorCauHoi = taoVectorTfIdf(tachTu(cauHoi), this.bangIdf);
        if (vectorCauHoi.isEmpty()) return Collections.emptyList();

        return danhSachTaiLieu.stream()
                .filter(tl -> loaiTaiLieu.equals(tl.getLoaiTaiLieu()))
                .map(tl -> new KetQuaTimKiemVector(tl, tinhDoTuongDongCosine(vectorCauHoi, tl.getVector())))
                .filter(kq -> kq.getDiemTuongDong() > 0.0)
                .sorted(Comparator.comparingDouble(KetQuaTimKiemVector::getDiemTuongDong).reversed())
                .limit(soLuongToiDa)
                .toList();
    }

    // Lay danh sach tai lieu theo loai (dung khi khach hoi chung chung)
    @Transactional(readOnly = true)
    public List<TaiLieuVector> layTaiLieuTheoLoai(String loaiTaiLieu, int gioiHan) {
        damBaoDaNapChiMuc();
        return danhSachTaiLieu.stream()
                .filter(tl -> loaiTaiLieu.equals(tl.getLoaiTaiLieu()))
                .limit(gioiHan)
                .toList();
    }

    // Lay toan bo tai lieu theo loai de loc gia/chu de chinh xac
    @Transactional(readOnly = true)
    public List<TaiLieuVector> layTatCaTaiLieuTheoLoai(String loaiTaiLieu) {
        damBaoDaNapChiMuc();
        return danhSachTaiLieu.stream()
                .filter(tl -> loaiTaiLieu.equals(tl.getLoaiTaiLieu()))
                .toList();
    }

    // Cham diem tuong dong vector cho mot tap tai lieu da loc san
    @Transactional(readOnly = true)
    public List<KetQuaTimKiemVector> chamDiemDanhSach(String cauHoi, List<TaiLieuVector> danhSachLoc) {
        damBaoDaNapChiMuc();
        if (danhSachLoc == null || danhSachLoc.isEmpty()) return Collections.emptyList();
        Map<String, Double> vectorCauHoi = taoVectorTfIdf(tachTu(cauHoi), this.bangIdf);
        if (vectorCauHoi.isEmpty()) {
            return danhSachLoc.stream()
                    .map(tl -> new KetQuaTimKiemVector(tl, 0.0))
                    .toList();
        }
        return danhSachLoc.stream()
                .map(tl -> new KetQuaTimKiemVector(tl, tinhDoTuongDongCosine(vectorCauHoi, tl.getVector())))
                .sorted(Comparator.comparingDouble(KetQuaTimKiemVector::getDiemTuongDong).reversed())
                .toList();
    }

    // Tach tu don va cum 2 tu khong dau, loai cum so sanh "re nhat" de tranh nham "nhat" thanh Nhat Ban
    private List<String> tachTu(String vanBan) {
        if (vanBan == null) return Collections.emptyList();
        String daLamSach = vanBan.toLowerCase(Locale.ROOT)
                .replaceAll("\\b(rẻ|đắt|cao|thấp|tốt|đẹp|mới|gần|nhiều|ít)\\s+nhất\\b", " ")
                .replaceAll("\\bnhất\\b", " ");

        String daChuanHoa = Normalizer.normalize(daLamSach, Normalizer.Form.NFD);
        daChuanHoa = BO_DAU_TIENG_VIET.matcher(daChuanHoa).replaceAll("")
                .replace('đ', 'd')
                .replaceAll("[^a-z0-9\\s]", " ")
                .trim();

        if (daChuanHoa.isEmpty()) return Collections.emptyList();
        String[] cacTu = daChuanHoa.split("\\s+");

        List<String> tuHopLe = new ArrayList<>();
        for (String tu : cacTu) {
            if (tu.length() >= 2 && !TU_DUNG_TIENG_VIET.contains(tu)) {
                tuHopLe.add(tu);
            }
        }

        List<String> ketQua = new ArrayList<>();
        for (int i = 0; i < tuHopLe.size(); i++) {
            ketQua.add(tuHopLe.get(i));
            if (i + 1 < tuHopLe.size()) {
                ketQua.add(tuHopLe.get(i) + "_" + tuHopLe.get(i + 1));
            }
        }
        return ketQua;
    }

    private Map<String, Double> taoVectorTfIdf(List<String> danhSachTu, Map<String, Double> idf) {
        if (danhSachTu.isEmpty()) return Collections.emptyMap();

        Map<String, Integer> tanSuatTu = new HashMap<>();
        for (String tu : danhSachTu) {
            tanSuatTu.merge(tu, 1, Integer::sum);
        }

        Map<String, Double> vector = new HashMap<>();
        double tongBinhPhuong = 0.0;
        for (Map.Entry<String, Integer> entry : tanSuatTu.entrySet()) {
            double trongSo = (1.0 + Math.log(entry.getValue())) * idf.getOrDefault(entry.getKey(), 1.0);
            vector.put(entry.getKey(), trongSo);
            tongBinhPhuong += trongSo * trongSo;
        }

        double doDai = Math.sqrt(tongBinhPhuong);
        if (doDai > 0.0) {
            for (Map.Entry<String, Double> entry : vector.entrySet()) {
                entry.setValue(entry.getValue() / doDai);
            }
        }
        return vector;
    }

    private double tinhDoTuongDongCosine(Map<String, Double> v1, Map<String, Double> v2) {
        if (v1.isEmpty() || v2.isEmpty()) return 0.0;
        Map<String, Double> nganHon = v1.size() <= v2.size() ? v1 : v2;
        Map<String, Double> daiHon = v1.size() <= v2.size() ? v2 : v1;

        double tichVoHuong = 0.0;
        for (Map.Entry<String, Double> entry : nganHon.entrySet()) {
            Double giaTriBenKia = daiHon.get(entry.getKey());
            if (giaTriBenKia != null) {
                tichVoHuong += entry.getValue() * giaTriBenKia;
            }
        }
        return tichVoHuong;
    }

    private record TaiLieuTho(String maTaiLieu, String loaiTaiLieu, String noiDung, TourDTO thongTinTour) {}
}
