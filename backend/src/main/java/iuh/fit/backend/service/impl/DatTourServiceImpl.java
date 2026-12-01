package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.DatTourRequest;
import iuh.fit.backend.dto.response.DatTourResponse;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.service.DatTourService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DatTourServiceImpl implements DatTourService {

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final HanhKhachRepository hanhKhachRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;
    private final ThanhToanRepository thanhToanRepository;

    @Override
    @Transactional
    public DatTourResponse datTour(DatTourRequest request, Long maNguoiDung) {
        // 1. Lấy thông tin lịch khởi hành (Khóa chống overbooking)
        LichKhoiHanh lichKH = lichKhoiHanhRepository.findByIdWithLock(request.getMaLichKH())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch khởi hành"));

        // 2. Đếm số lượng khách
        int soLuongNguoiLon = 0, soLuongTreEm = 0, soLuongEmBe = 0;
        for (var hk : request.getDanhSachHanhKhach()) {
            if ("NGUOI_LON".equals(hk.getLoaiHanhKhach())) soLuongNguoiLon++;
            else if ("TRE_EM".equals(hk.getLoaiHanhKhach())) soLuongTreEm++;
            else if ("EM_BE".equals(hk.getLoaiHanhKhach())) soLuongEmBe++;
        }
        int tongSoKhach = soLuongNguoiLon + soLuongTreEm + soLuongEmBe;

        // 3. Kiểm tra chỗ trống
        if (lichKH.getSoChoConLai() < tongSoKhach) {
            throw new RuntimeException("Tour đã hết chỗ hoặc không đủ chỗ cho số lượng khách này!");
        }

        // 4. Tính toán giá tiền
        Tour tour = lichKH.getTour();
        BigDecimal giaNguoiLon = tour.getGiaNguoiLon();
        BigDecimal giaTreEm = tour.getGiaTreEm();
        BigDecimal giaEmBe = tour.getGiaEmBe();

        BigDecimal tongTien = giaNguoiLon.multiply(BigDecimal.valueOf(soLuongNguoiLon))
                .add(giaTreEm.multiply(BigDecimal.valueOf(soLuongTreEm)))
                .add(giaEmBe.multiply(BigDecimal.valueOf(soLuongEmBe)));

        // 5. Tính tiền giảm giá
        BigDecimal tienGiam = BigDecimal.ZERO;

        // 5.1 Chiết khấu khách hàng thân thiết (>= 3 đơn thành công -> giảm 3%)
        // SỬA LỖI: Dùng Enum thay vì String (giả sử Entity của bạn dùng Enum TrangThaiDonHang)
        int soDonThanhCong = donHangRepository.countByNguoiDung_MaNguoiDungAndTrangThai(maNguoiDung, TrangThaiDonHang.DA_XAC_NHAN);
        if (soDonThanhCong >= 3) {
            // Tính 3% (0.03)
            BigDecimal giamVip = tongTien.multiply(new BigDecimal("0.03"));
            tienGiam = tienGiam.add(giamVip);
        }

        // 5.2 Áp dụng mã khuyến mãi (nếu có)
        KhuyenMai km = null; // Khai báo ngoài để lưu vào DonHang
        if (request.getMaKhuyenMai() != null) {
            km = khuyenMaiRepository.findById(request.getMaKhuyenMai())
                    .orElseThrow(() -> new NotFoundException("Mã khuyến mãi không tồn tại"));

            // SỬA LỖI: Check null an toàn cho số lượng
            int daDung = km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0;
            int toiDa = km.getSoLuongToiDa() != null ? km.getSoLuongToiDa() : Integer.MAX_VALUE;

            if (km.getTrangThai() != null && km.getTrangThai() && daDung < toiDa) {
                BigDecimal giamKM = BigDecimal.ZERO;

                if (km.getLoaiGiamGia() == LoaiGiamGia.PHAN_TRAM) {
                    // SỬA LỖI: Chia phần trăm phải có RoundingMode để tránh lỗi ArithmeticException
                    giamKM = tongTien.multiply(km.getGiaTriGiam())
                            .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

                    if (km.getGiamToiDa() != null && giamKM.compareTo(km.getGiamToiDa()) > 0) {
                        giamKM = km.getGiamToiDa(); // Không vượt quá mức giảm tối đa
                    }
                } else {
                    giamKM = km.getGiaTriGiam(); // Giảm trực tiếp số tiền
                }

                tienGiam = tienGiam.add(giamKM);

                // Cập nhật lượt dùng mã
                km.setSoLuongDaDung(daDung + 1);
                khuyenMaiRepository.save(km);
            } else {
                throw new RuntimeException("Mã khuyến mãi đã hết lượt sử dụng hoặc không hợp lệ!");
            }
        }

        // Đảm bảo tiền giảm không vượt quá tổng tiền
        if (tienGiam.compareTo(tongTien) > 0) tienGiam = tongTien;
        BigDecimal thanhTien = tongTien.subtract(tienGiam);

        // 6. Lưu Đơn Hàng
        NguoiDung nguoiDung = nguoiDungRepository.findById(maNguoiDung)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy người dùng"));

        boolean mienPhiSauKhuyenMai = thanhTien.compareTo(BigDecimal.ZERO) == 0;

        DonHang donHang = new DonHang();
        donHang.setNgayDat(LocalDateTime.now());
        donHang.setTongTien(tongTien);
        donHang.setTienGiam(tienGiam);
        donHang.setThanhTien(thanhTien);
        donHang.setTrangThai(mienPhiSauKhuyenMai ? TrangThaiDonHang.DA_XAC_NHAN : TrangThaiDonHang.CHO_XU_LY);
        donHang.setGhiChu(request.getGhiChu());
        donHang.setNguoiDung(nguoiDung);
        donHang.setKhuyenMai(km);
        donHang = donHangRepository.save(donHang);

        // 7. Lưu Chi Tiết Đơn Hàng
        ChiTietDonHang chiTiet = new ChiTietDonHang();
        chiTiet.setDonHang(donHang);
        chiTiet.setLichKhoiHanh(lichKH);
        chiTiet.setSoLuongNguoiLon(soLuongNguoiLon);
        chiTiet.setSoLuongTreEm(soLuongTreEm);
        chiTiet.setSoLuongEmBe(soLuongEmBe);
        chiTiet.setDonGiaNguoiLon(giaNguoiLon);
        chiTiet.setDonGiaTreEm(giaTreEm);
        chiTiet.setDonGiaEmBe(giaEmBe);
        chiTiet = chiTietDonHangRepository.save(chiTiet);

        // 8. Lưu Danh sách Hành Khách
        List<HanhKhach> dsHanhKhach = new ArrayList<>();
        for (var hkReq : request.getDanhSachHanhKhach()) {
            HanhKhach hk = new HanhKhach();
            hk.setHoTen(hkReq.getHoTen());
            hk.setLoaiHanhKhach(LoaiHanhKhach.valueOf(hkReq.getLoaiHanhKhach()));

            //  (yyyy-MM-dd)
            hk.setNgaySinh(LocalDate.parse(hkReq.getNgaySinh()));

            hk.setGioiTinh(hkReq.getGioiTinh());
            hk.setCccdHoChieu(hkReq.getCccdHoChieu());
            hk.setChiTietDonHang(chiTiet);
            dsHanhKhach.add(hk);
        }
        hanhKhachRepository.saveAll(dsHanhKhach);

        // 9. Lưu Thanh Toán
        PhuongThucThanhToan ptThanhToan = parsePhuongThucThanhToan(request.getPhuongThucThanhToan());

        ThanhToan thanhToan = new ThanhToan();
        thanhToan.setMaGiaoDich(taoMaGiaoDich(ptThanhToan));
        thanhToan.setDonHang(donHang);
        thanhToan.setPhuongThuc(ptThanhToan);
        thanhToan.setSoTien(thanhTien);
        thanhToan.setTrangThai(mienPhiSauKhuyenMai ? TrangThaiThanhToan.DA_THANH_TOAN : TrangThaiThanhToan.DANG_CHO);
        thanhToan.setThoiGian(LocalDateTime.now());
        thanhToanRepository.save(thanhToan);

        // 10. CẬP NHẬT SỐ CHỖ CÒN LẠI (tự chuyển HET_CHO khi về 0)
        int soChoConLaiMoi = lichKH.getSoChoConLai() - tongSoKhach;
        lichKH.setSoChoConLai(soChoConLaiMoi);
        if (soChoConLaiMoi <= 0) {
            lichKH.setTrangThai(TrangThaiLichKhoiHanh.HET_CHO);
        }
        lichKhoiHanhRepository.save(lichKH);

        // 11. Trả kết quả
        return DatTourResponse.builder()
                .maDonHang(donHang.getMaDonHang())
                .tongTien(tongTien)
                .tienGiam(tienGiam)
                .thanhTien(thanhTien)
                .trangThai("Đặt tour thành công")
                .build();
    }

    private String taoMaGiaoDich(PhuongThucThanhToan phuongThuc) {
        String digits = String.format("%010d", Math.abs(System.nanoTime() % 10_000_000_000L));
        String shortRandom = String.format("%06d", java.util.concurrent.ThreadLocalRandom.current().nextInt(1_000_000));
        String datePrefix = java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("yyMMdd"));

        if (phuongThuc == null) {
            return "FT" + digits;
        }

        return switch (phuongThuc.name()) {
            case "VNPAY" -> "VNP" + digits;
            case "MOMO" -> "MOMO" + digits;
            case "ZALOPAY" -> datePrefix + "_" + shortRandom;
            default -> "FT" + digits; // CHUYEN_KHOAN, VIETQR...
        };
    }
    private PhuongThucThanhToan parsePhuongThucThanhToan(String raw) {
        if (raw == null || raw.isBlank()) {
            return PhuongThucThanhToan.CHUYEN_KHOAN;
        }
        String normalized = raw.trim();
        for (PhuongThucThanhToan item : PhuongThucThanhToan.values()) {
            if (item.name().equalsIgnoreCase(normalized) || item.getTenHT().equalsIgnoreCase(normalized)) {
                return item;
            }
        }
        return PhuongThucThanhToan.valueOf(normalized.toUpperCase());
    }
}