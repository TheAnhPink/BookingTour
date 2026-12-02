package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.admin.AdminDashboardResponse;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final TourRepository tourRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard(Integer nam) {
        LocalDateTime hienTai = LocalDateTime.now();
        int namHienTai = hienTai.getYear();
        int thangHienTai = hienTai.getMonthValue();
        int namDuocChon = (nam != null && nam >= 2000 && nam <= 2100) ? nam : namHienTai;

        List<DonHang> tatCaDonHang = donHangRepository.findAll();
        List<ChiTietDonHang> tatCaChiTiet = chiTietDonHangRepository.findAll();

        // gom chi tiet theo ma don de do phai query lai nhieu lan
        Map<Long, List<ChiTietDonHang>> chiTietTheoDon = new HashMap<>();
        for (ChiTietDonHang chiTiet : tatCaChiTiet) {
            if (chiTiet.getDonHang() != null && chiTiet.getDonHang().getMaDonHang() != null) {
                chiTietTheoDon
                        .computeIfAbsent(chiTiet.getDonHang().getMaDonHang(), k -> new ArrayList<>())
                        .add(chiTiet);
            }
        }

        BigDecimal tongDoanhThu = BigDecimal.ZERO;
        BigDecimal doanhThuNam = BigDecimal.ZERO;
        BigDecimal doanhThuThangNay = BigDecimal.ZERO;

        long soDonDaXacNhan = 0;
        long soDonChoXuLy = 0;
        long soDonDaHuy = 0;
        long soDonChoHoanTien = 0;
        BigDecimal tongTienChoHoan = BigDecimal.ZERO;

        BigDecimal[] doanhThuThang = new BigDecimal[13];
        long[] soDonThang = new long[13];
        Arrays.fill(doanhThuThang, BigDecimal.ZERO);

        TreeSet<Integer> tapNamCoDuLieu = new TreeSet<>(Comparator.reverseOrder());
        tapNamCoDuLieu.add(namHienTai);
        tapNamCoDuLieu.add(namDuocChon);

        // luu thong ke doanh thu cua tung tour de lay top tour
        Map<Long, ThongKeTourTam> thongKeTheoTour = new HashMap<>();

        for (DonHang donHang : tatCaDonHang) {
            if (donHang.getNgayDat() != null) {
                tapNamCoDuLieu.add(donHang.getNgayDat().getYear());
            }

            BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
            TrangThaiDonHang trangThai = donHang.getTrangThai();

            if (trangThai == TrangThaiDonHang.DA_XAC_NHAN) {
                soDonDaXacNhan++;
                tongDoanhThu = tongDoanhThu.add(thanhTien);

                if (donHang.getNgayDat() != null) {
                    int namDat = donHang.getNgayDat().getYear();
                    int thangDat = donHang.getNgayDat().getMonthValue();
                    if (namDat == namDuocChon) {
                        doanhThuNam = doanhThuNam.add(thanhTien);
                        doanhThuThang[thangDat] = doanhThuThang[thangDat].add(thanhTien);
                        soDonThang[thangDat]++;
                    }
                    if (namDat == namHienTai && thangDat == thangHienTai) {
                        doanhThuThangNay = doanhThuThangNay.add(thanhTien);
                    }
                }

                List<ChiTietDonHang> dsChiTietCuaDon = chiTietTheoDon.getOrDefault(donHang.getMaDonHang(), List.of());
                Set<Long> cacTourDaDemTrongDon = new HashSet<>();
                for (ChiTietDonHang chiTiet : dsChiTietCuaDon) {
                    LichKhoiHanh lichKhoiHanh = chiTiet.getLichKhoiHanh();
                    Tour tour = lichKhoiHanh != null ? lichKhoiHanh.getTour() : null;
                    if (tour == null || tour.getMaTour() == null) continue;

                    ThongKeTourTam thongKe = thongKeTheoTour.computeIfAbsent(
                            tour.getMaTour(),
                            id -> new ThongKeTourTam(tour.getMaTour(), tour.getTenTour(), tour.getDiemDen())
                    );
                    if (cacTourDaDemTrongDon.add(tour.getMaTour())) {
                        thongKe.soDonHang++;
                    }
                    thongKe.tongSoKhach += chiTiet.tinhTongSoLuongHanhKhach();
                    thongKe.doanhThu = thongKe.doanhThu.add(chiTiet.tinhTongTienChiTiet());
                }
            } else if (trangThai == TrangThaiDonHang.CHO_XU_LY) {
                soDonChoXuLy++;
            } else if (trangThai == TrangThaiDonHang.DA_HUY) {
                soDonDaHuy++;
                BigDecimal tienPhat = donHang.getTienPhatHuy() != null ? donHang.getTienPhatHuy() : BigDecimal.ZERO;
                BigDecimal tienHoan = thanhTien.subtract(tienPhat).max(BigDecimal.ZERO);
                if (tienHoan.compareTo(BigDecimal.ZERO) > 0 && !Boolean.TRUE.equals(donHang.getDaHoanTien())) {
                    soDonChoHoanTien++;
                    tongTienChoHoan = tongTienChoHoan.add(tienHoan);
                }
            }
        }

        List<AdminDashboardResponse.MonthlyRevenueItem> dsDoanhThuThang = new ArrayList<>();
        for (int thang = 1; thang <= 12; thang++) {
            dsDoanhThuThang.add(AdminDashboardResponse.MonthlyRevenueItem.builder()
                    .thang(thang)
                    .doanhThu(doanhThuThang[thang])
                    .soDonHang(soDonThang[thang])
                    .build());
        }

        List<AdminDashboardResponse.TopTourItem> dsTopTour = thongKeTheoTour.values().stream()
                .sorted(Comparator.comparing((ThongKeTourTam t) -> t.doanhThu).reversed())
                .limit(5)
                .map(t -> AdminDashboardResponse.TopTourItem.builder()
                        .maTour(t.maTour)
                        .tenTour(t.tenTour)
                        .diemDen(t.diemDen)
                        .soDonHang(t.soDonHang)
                        .tongSoKhach(t.tongSoKhach)
                        .doanhThu(t.doanhThu)
                        .build())
                .toList();

        List<AdminDashboardResponse.RecentOrderItem> dsDonGanDay = tatCaDonHang.stream()
                .sorted(Comparator.comparing(DonHang::getMaDonHang, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(6)
                .map(donHang -> {
                    List<ChiTietDonHang> dsChiTietCuaDon = chiTietTheoDon.getOrDefault(donHang.getMaDonHang(), List.of());
                    String tenTour = dsChiTietCuaDon.stream()
                            .map(ChiTietDonHang::getLichKhoiHanh)
                            .filter(Objects::nonNull)
                            .map(LichKhoiHanh::getTour)
                            .filter(Objects::nonNull)
                            .map(Tour::getTenTour)
                            .filter(Objects::nonNull)
                            .distinct()
                            .reduce((a, b) -> a + ", " + b)
                            .orElse("Chưa xác định");

                    return AdminDashboardResponse.RecentOrderItem.builder()
                            .maDonHang(donHang.getMaDonHang())
                            .tenKhachHang(donHang.getNguoiDung() != null ? donHang.getNguoiDung().getHoTen() : "—")
                            .tenTour(tenTour)
                            .ngayDat(donHang.getNgayDat())
                            .thanhTien(donHang.getThanhTien())
                            .trangThai(donHang.getTrangThai() != null ? donHang.getTrangThai().name() : null)
                            .tenTrangThai(layTenTrangThai(donHang.getTrangThai()))
                            .build();
                })
                .toList();

        LocalDate dauThangNay = LocalDate.of(namHienTai, thangHienTai, 1);
        long tongSoTour = tourRepository.count();
        long soTourHoatDong = tourRepository.countByTrangThai(TrangThaiTour.HOAT_DONG);
        long soLichKhoiHanhSapToi = lichKhoiHanhRepository.countByNgayKhoiHanhAfter(hienTai);
        long tongKhachHang = nguoiDungRepository.countByVaiTro(VaiTro.KHACH_HANG);
        long khachHangMoiThangNay = nguoiDungRepository.countByVaiTroAndNgayTaoGreaterThanEqual(VaiTro.KHACH_HANG, dauThangNay);
        long soKhuyenMaiDangChay = khuyenMaiRepository.findAll().stream().filter(KhuyenMai::kiemTraHieuLuc).count();

        return AdminDashboardResponse.builder()
                .namThongKe(namDuocChon)
                .cacNamCoDuLieu(new ArrayList<>(tapNamCoDuLieu))
                .tongDoanhThu(tongDoanhThu)
                .doanhThuNam(doanhThuNam)
                .doanhThuThangNay(doanhThuThangNay)
                .tongDonHang(tatCaDonHang.size())
                .soDonDaXacNhan(soDonDaXacNhan)
                .soDonChoXuLy(soDonChoXuLy)
                .soDonDaHuy(soDonDaHuy)
                .soDonChoHoanTien(soDonChoHoanTien)
                .tongTienChoHoan(tongTienChoHoan)
                .tongSoTour(tongSoTour)
                .soTourHoatDong(soTourHoatDong)
                .soLichKhoiHanhSapToi(soLichKhoiHanhSapToi)
                .tongKhachHang(tongKhachHang)
                .khachHangMoiThangNay(khachHangMoiThangNay)
                .soKhuyenMaiDangChay(soKhuyenMaiDangChay)
                .doanhThuTheoThang(dsDoanhThuThang)
                .topTours(dsTopTour)
                .donHangGanDay(dsDonGanDay)
                .build();
    }

    private String layTenTrangThai(TrangThaiDonHang trangThai) {
        if (trangThai == null) return "";
        return switch (trangThai) {
            case CHO_XU_LY -> "Chờ xử lý";
            case DA_XAC_NHAN -> "Đã xác nhận";
            case DA_HUY -> "Đã hủy";
        };
    }

    // lop tam de cong don so lieu cho tung tour
    private static class ThongKeTourTam {
        final Long maTour;
        final String tenTour;
        final String diemDen;
        long soDonHang = 0;
        long tongSoKhach = 0;
        BigDecimal doanhThu = BigDecimal.ZERO;

        ThongKeTourTam(Long maTour, String tenTour, String diemDen) {
            this.maTour = maTour;
            this.tenTour = tenTour;
            this.diemDen = diemDen;
        }
    }
}
