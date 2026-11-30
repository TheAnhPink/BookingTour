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
        LocalDateTime now = LocalDateTime.now();
        int currentYear = now.getYear();
        int currentMonth = now.getMonthValue();
        int selectedYear = (nam != null && nam >= 2000 && nam <= 2100) ? nam : currentYear;

        List<DonHang> allOrders = donHangRepository.findAll();
        List<ChiTietDonHang> allDetails = chiTietDonHangRepository.findAll();

        // Nhom chi tiet theo ma don hang de tra cuu nhanh
        Map<Long, List<ChiTietDonHang>> detailsByOrderId = new HashMap<>();
        for (ChiTietDonHang ct : allDetails) {
            if (ct.getDonHang() != null && ct.getDonHang().getMaDonHang() != null) {
                detailsByOrderId.computeIfAbsent(ct.getDonHang().getMaDonHang(), k -> new ArrayList<>()).add(ct);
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

        TreeSet<Integer> yearsSet = new TreeSet<>(Comparator.reverseOrder());
        yearsSet.add(currentYear);
        yearsSet.add(selectedYear);

        // Thong ke top tour theo don da xac nhan
        Map<Long, TourStatAccumulator> tourStats = new HashMap<>();

        for (DonHang d : allOrders) {
            if (d.getNgayDat() != null) {
                yearsSet.add(d.getNgayDat().getYear());
            }

            BigDecimal thanhTien = d.getThanhTien() != null ? d.getThanhTien() : BigDecimal.ZERO;
            TrangThaiDonHang st = d.getTrangThai();

            if (st == TrangThaiDonHang.DA_XAC_NHAN) {
                soDonDaXacNhan++;
                tongDoanhThu = tongDoanhThu.add(thanhTien);

                if (d.getNgayDat() != null) {
                    int y = d.getNgayDat().getYear();
                    int m = d.getNgayDat().getMonthValue();
                    if (y == selectedYear) {
                        doanhThuNam = doanhThuNam.add(thanhTien);
                        doanhThuThang[m] = doanhThuThang[m].add(thanhTien);
                        soDonThang[m]++;
                    }
                    if (y == currentYear && m == currentMonth) {
                        doanhThuThangNay = doanhThuThangNay.add(thanhTien);
                    }
                }

                List<ChiTietDonHang> cts = detailsByOrderId.getOrDefault(d.getMaDonHang(), List.of());
                Set<Long> countedToursInOrder = new HashSet<>();
                for (ChiTietDonHang ct : cts) {
                    LichKhoiHanh lkh = ct.getLichKhoiHanh();
                    Tour t = lkh != null ? lkh.getTour() : null;
                    if (t == null || t.getMaTour() == null) continue;

                    TourStatAccumulator acc = tourStats.computeIfAbsent(
                            t.getMaTour(),
                            id -> new TourStatAccumulator(t.getMaTour(), t.getTenTour(), t.getDiemDen())
                    );
                    if (countedToursInOrder.add(t.getMaTour())) {
                        acc.soDonHang++;
                    }
                    acc.tongSoKhach += ct.tinhTongSoLuongHanhKhach();
                    acc.doanhThu = acc.doanhThu.add(ct.tinhTongTienChiTiet());
                }
            } else if (st == TrangThaiDonHang.CHO_XU_LY) {
                soDonChoXuLy++;
            } else if (st == TrangThaiDonHang.DA_HUY) {
                soDonDaHuy++;
                BigDecimal tienPhat = d.getTienPhatHuy() != null ? d.getTienPhatHuy() : BigDecimal.ZERO;
                BigDecimal tienHoan = thanhTien.subtract(tienPhat).max(BigDecimal.ZERO);
                if (tienHoan.compareTo(BigDecimal.ZERO) > 0 && !Boolean.TRUE.equals(d.getDaHoanTien())) {
                    soDonChoHoanTien++;
                    tongTienChoHoan = tongTienChoHoan.add(tienHoan);
                }
            }
        }

        List<AdminDashboardResponse.MonthlyRevenueItem> monthlyItems = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            monthlyItems.add(AdminDashboardResponse.MonthlyRevenueItem.builder()
                    .thang(m)
                    .doanhThu(doanhThuThang[m])
                    .soDonHang(soDonThang[m])
                    .build());
        }

        List<AdminDashboardResponse.TopTourItem> topTours = tourStats.values().stream()
                .sorted(Comparator.comparing((TourStatAccumulator a) -> a.doanhThu).reversed())
                .limit(5)
                .map(a -> AdminDashboardResponse.TopTourItem.builder()
                        .maTour(a.maTour)
                        .tenTour(a.tenTour)
                        .diemDen(a.diemDen)
                        .soDonHang(a.soDonHang)
                        .tongSoKhach(a.tongSoKhach)
                        .doanhThu(a.doanhThu)
                        .build())
                .toList();

        List<AdminDashboardResponse.RecentOrderItem> recentOrders = allOrders.stream()
                .sorted(Comparator.comparing(DonHang::getMaDonHang, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(6)
                .map(d -> {
                    List<ChiTietDonHang> cts = detailsByOrderId.getOrDefault(d.getMaDonHang(), List.of());
                    String tenTour = cts.stream()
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
                            .maDonHang(d.getMaDonHang())
                            .tenKhachHang(d.getNguoiDung() != null ? d.getNguoiDung().getHoTen() : "—")
                            .tenTour(tenTour)
                            .ngayDat(d.getNgayDat())
                            .thanhTien(d.getThanhTien())
                            .trangThai(d.getTrangThai() != null ? d.getTrangThai().name() : null)
                            .tenTrangThai(getTenTrangThai(d.getTrangThai()))
                            .build();
                })
                .toList();

        LocalDate startOfMonth = LocalDate.of(currentYear, currentMonth, 1);
        long tongSoTour = tourRepository.count();
        long soTourHoatDong = tourRepository.countByTrangThai(TrangThaiTour.HOAT_DONG);
        long soLichKhoiHanhSapToi = lichKhoiHanhRepository.countByNgayKhoiHanhAfter(now);
        long tongKhachHang = nguoiDungRepository.countByVaiTro(VaiTro.KHACH_HANG);
        long khachHangMoiThangNay = nguoiDungRepository.countByVaiTroAndNgayTaoGreaterThanEqual(VaiTro.KHACH_HANG, startOfMonth);
        long soKhuyenMaiDangChay = khuyenMaiRepository.findAll().stream().filter(KhuyenMai::kiemTraHieuLuc).count();

        return AdminDashboardResponse.builder()
                .namThongKe(selectedYear)
                .cacNamCoDuLieu(new ArrayList<>(yearsSet))
                .tongDoanhThu(tongDoanhThu)
                .doanhThuNam(doanhThuNam)
                .doanhThuThangNay(doanhThuThangNay)
                .tongDonHang(allOrders.size())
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
                .doanhThuTheoThang(monthlyItems)
                .topTours(topTours)
                .donHangGanDay(recentOrders)
                .build();
    }

    private String getTenTrangThai(TrangThaiDonHang trangThai) {
        if (trangThai == null) return "";
        return switch (trangThai) {
            case CHO_XU_LY -> "Chờ xử lý";
            case DA_XAC_NHAN -> "Đã xác nhận";
            case DA_HUY -> "Đã hủy";
        };
    }

    private static class TourStatAccumulator {
        final Long maTour;
        final String tenTour;
        final String diemDen;
        long soDonHang = 0;
        long tongSoKhach = 0;
        BigDecimal doanhThu = BigDecimal.ZERO;

        TourStatAccumulator(Long maTour, String tenTour, String diemDen) {
            this.maTour = maTour;
            this.tenTour = tenTour;
            this.diemDen = diemDen;
        }
    }
}
