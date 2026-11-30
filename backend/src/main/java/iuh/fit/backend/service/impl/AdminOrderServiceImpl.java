package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminCancelOrderRequest;
import iuh.fit.backend.dto.response.admin.AdminOrderDetailResponse;
import iuh.fit.backend.dto.response.admin.AdminOrderSummaryResponse;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.exception.FieldValidationException;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.ChiTietDonHangRepository;
import iuh.fit.backend.repository.DonHangRepository;
import iuh.fit.backend.repository.HanhKhachRepository;
import iuh.fit.backend.repository.LichKhoiHanhRepository;
import iuh.fit.backend.repository.ThanhToanRepository;
import iuh.fit.backend.service.AdminOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminOrderServiceImpl implements AdminOrderService {

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final HanhKhachRepository hanhKhachRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<AdminOrderSummaryResponse> getOrders(String tuKhoa, String trangThai, Boolean daHoanTien, int trang, int size) {
        String keyword = (tuKhoa != null && !tuKhoa.trim().isEmpty()) ? tuKhoa.trim() : null;
        TrangThaiDonHang statusEnum = parseTrangThai(trangThai);
        int pageIndex = Math.max(trang, 0);
        int pageSize = Math.min(Math.max(size, 1), 100);

        Pageable pageable = PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, "maDonHang"));
        return donHangRepository.searchAdminOrders(keyword, statusEnum, daHoanTien, pageable)
                .map(this::toSummaryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminOrderDetailResponse getOrderDetail(Long maDonHang) {
        DonHang donHang = findDonHangOrThrow(maDonHang);
        return toDetailResponse(donHang);
    }

    @Override
    @Transactional
    public AdminOrderDetailResponse cancelOrder(Long maDonHang, AdminCancelOrderRequest req) {
        DonHang donHang = findDonHangOrThrow(maDonHang);

        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            throw new RuntimeException("Không thể hủy đơn đặt tour đã hủy hoặc đã khởi hành");
        }

        LocalDateTime earliestDeparture = findEarliestDeparture(donHang);
        if (earliestDeparture != null && !earliestDeparture.isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Không thể hủy đơn đặt tour đã hủy hoặc đã khởi hành");
        }

        LocalDateTime now = LocalDateTime.now();
        donHang.setNgayHuy(now);

        boolean mienPhiPhat = Boolean.TRUE.equals(req.getMienPhiPhat());
        BigDecimal tienPhatHuy;
        if (mienPhiPhat || earliestDeparture == null) {
            tienPhatHuy = BigDecimal.ZERO;
        } else {
            tienPhatHuy = donHang.tinhPhiHuyTour(earliestDeparture.toLocalDate());
        }

        BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
        BigDecimal soTienHoan = thanhTien.subtract(tienPhatHuy).max(BigDecimal.ZERO);

        String bank = trimToNull(req.getNganHangHoanTien());
        String owner = trimToNull(req.getTenChuTaiKhoan());
        String account = trimToNull(req.getSoTaiKhoanHoanTien());

        if (soTienHoan.compareTo(BigDecimal.ZERO) > 0) {
            Map<String, String> fieldErrors = new LinkedHashMap<>();
            if (bank == null) {
                fieldErrors.put("nganHangHoanTien", "Vui lòng chọn hoặc nhập ngân hàng hoàn tiền");
            }
            if (owner == null) {
                fieldErrors.put("tenChuTaiKhoan", "Vui lòng nhập tên chủ tài khoản nhận hoàn tiền");
            }
            if (account == null) {
                fieldErrors.put("soTaiKhoanHoanTien", "Vui lòng nhập số tài khoản nhận hoàn tiền");
            }
            if (!fieldErrors.isEmpty()) {
                throw new FieldValidationException(fieldErrors);
            }
        }

        donHang.setTrangThai(TrangThaiDonHang.DA_HUY);
        donHang.setLyDoHuy(trimToNull(req.getLyDoHuy()));
        donHang.setTienPhatHuy(tienPhatHuy);
        donHang.setNganHangHoanTien(bank);
        donHang.setTenChuTaiKhoan(owner);
        donHang.setSoTaiKhoanHoanTien(account);
        donHang.setDaHoanTien(false);

        // Hoàn trả số chỗ trống về lịch khởi hành tương ứng
        List<ChiTietDonHang> chiTiets = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        for (ChiTietDonHang ct : chiTiets) {
            LichKhoiHanh lkh = ct.getLichKhoiHanh();
            int tongSoKhach = ct.tinhTongSoLuongHanhKhach();
            if (lkh != null && tongSoKhach > 0) {
                lkh.hoanTraSoChoConLai(tongSoKhach);
                lichKhoiHanhRepository.save(lkh);
            }
        }

        DonHang saved = donHangRepository.save(donHang);
        return toDetailResponse(saved);
    }

    @Override
    @Transactional
    public AdminOrderDetailResponse confirmRefund(Long maDonHang) {
        DonHang donHang = findDonHangOrThrow(maDonHang);

        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) {
            throw new RuntimeException("Chỉ có thể xác nhận hoàn tiền cho đơn hàng đã hủy");
        }

        BigDecimal soTienHoan = calcSoTienHoan(donHang);
        if (soTienHoan.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Đơn hàng này không phát sinh số tiền cần hoàn");
        }

        if (Boolean.TRUE.equals(donHang.getDaHoanTien())) {
            throw new RuntimeException("Đơn hàng này đã được xác nhận hoàn tiền trước đó");
        }

        donHang.setDaHoanTien(true);
        DonHang saved = donHangRepository.save(donHang);
        return toDetailResponse(saved);
    }

    private DonHang findDonHangOrThrow(Long maDonHang) {
        return donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn hàng với mã: " + maDonHang));
    }

    private TrangThaiDonHang parseTrangThai(String trangThai) {
        if (trangThai == null || trangThai.trim().isEmpty()) {
            return null;
        }
        try {
            return TrangThaiDonHang.valueOf(trangThai.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Trạng thái đơn hàng không hợp lệ: " + trangThai);
        }
    }

    private String getTenTrangThai(TrangThaiDonHang trangThai) {
        if (trangThai == null) return "";
        return switch (trangThai) {
            case CHO_XU_LY -> "Chờ xử lý";
            case DA_XAC_NHAN -> "Đã xác nhận";
            case DA_HUY -> "Đã hủy";
        };
    }

    private LocalDateTime findEarliestDeparture(DonHang donHang) {
        List<ChiTietDonHang> chiTiets = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        if (chiTiets.isEmpty()) {
            return null;
        }
        return chiTiets.stream()
                .map(ChiTietDonHang::getLichKhoiHanh)
                .filter(Objects::nonNull)
                .map(LichKhoiHanh::getNgayKhoiHanh)
                .filter(Objects::nonNull)
                .min(LocalDateTime::compareTo)
                .orElse(null);
    }

    private BigDecimal calcSoTienHoan(DonHang donHang) {
        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) {
            return BigDecimal.ZERO;
        }
        BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
        BigDecimal tienPhat = donHang.getTienPhatHuy() != null ? donHang.getTienPhatHuy() : BigDecimal.ZERO;
        return thanhTien.subtract(tienPhat).max(BigDecimal.ZERO);
    }

    private boolean canCancelOrder(DonHang donHang, LocalDateTime earliestDeparture) {
        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return false;
        }
        return earliestDeparture == null || earliestDeparture.isAfter(LocalDateTime.now());
    }

    private String buildVietQrUrl(DonHang donHang, BigDecimal soTienHoan) {
        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) return null;
        if (soTienHoan == null || soTienHoan.compareTo(BigDecimal.ZERO) <= 0) return null;

        String bank = trimToNull(donHang.getNganHangHoanTien());
        String account = trimToNull(donHang.getSoTaiKhoanHoanTien());
        if (bank == null || account == null) return null;

        String cleanBank = bank.replaceAll("\\s+", "");
        String cleanAccount = account.replaceAll("\\s+", "");
        long amount = soTienHoan.longValue();
        String addInfo = urlEncode("Hoan tien don " + donHang.getMaDonHang());
        String owner = trimToNull(donHang.getTenChuTaiKhoan());

        StringBuilder sb = new StringBuilder();
        sb.append("https://img.vietqr.io/image/")
                .append(urlEncode(cleanBank))
                .append("-")
                .append(urlEncode(cleanAccount))
                .append("-compact2.png?amount=")
                .append(amount)
                .append("&addInfo=")
                .append(addInfo);

        if (owner != null) {
            sb.append("&accountName=").append(urlEncode(owner));
        }
        return sb.toString();
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private AdminOrderSummaryResponse toSummaryResponse(DonHang d) {
        NguoiDung u = d.getNguoiDung();
        List<ChiTietDonHang> chiTiets = chiTietDonHangRepository.findByDonHang_MaDonHang(d.getMaDonHang());

        int tongSoKhach = chiTiets.stream().mapToInt(ChiTietDonHang::tinhTongSoLuongHanhKhach).sum();
        LocalDateTime earliestDeparture = findEarliestDeparture(d);

        String tenTour = chiTiets.stream()
                .map(ChiTietDonHang::getLichKhoiHanh)
                .filter(Objects::nonNull)
                .map(LichKhoiHanh::getTour)
                .filter(Objects::nonNull)
                .map(Tour::getTenTour)
                .filter(Objects::nonNull)
                .distinct()
                .reduce((a, b) -> a + ", " + b)
                .orElse("Chưa xác định");

        BigDecimal soTienHoan = calcSoTienHoan(d);
        boolean daHoanTien = Boolean.TRUE.equals(d.getDaHoanTien());
        boolean canHoanTien = d.getTrangThai() == TrangThaiDonHang.DA_HUY
                && soTienHoan.compareTo(BigDecimal.ZERO) > 0
                && !daHoanTien;

        return AdminOrderSummaryResponse.builder()
                .maDonHang(d.getMaDonHang())
                .ngayDat(d.getNgayDat())
                .tenKhachHang(u != null ? u.getHoTen() : null)
                .emailKhachHang(u != null ? u.getEmail() : null)
                .soDienThoaiKhachHang(u != null ? u.getSoDienThoai() : null)
                .tenTour(tenTour)
                .ngayKhoiHanh(earliestDeparture)
                .tongSoKhach(tongSoKhach)
                .tongTien(d.getTongTien())
                .tienGiam(d.getTienGiam())
                .thanhTien(d.getThanhTien())
                .trangThai(d.getTrangThai() != null ? d.getTrangThai().name() : null)
                .tenTrangThai(getTenTrangThai(d.getTrangThai()))
                .tienPhatHuy(d.getTienPhatHuy())
                .soTienHoan(soTienHoan)
                .daHoanTien(daHoanTien)
                .coTheHuy(canCancelOrder(d, earliestDeparture))
                .canHoanTien(canHoanTien)
                .build();
    }

    private AdminOrderDetailResponse toDetailResponse(DonHang d) {
        NguoiDung u = d.getNguoiDung();
        LocalDateTime earliestDeparture = findEarliestDeparture(d);
        boolean coTheHuy = canCancelOrder(d, earliestDeparture);

        String lyDoKhongTheHuy = null;
        if (!coTheHuy) {
            if (d.getTrangThai() == TrangThaiDonHang.DA_HUY) {
                lyDoKhongTheHuy = "Đơn đặt tour đã được hủy trước đó.";
            } else {
                lyDoKhongTheHuy = "Tour đã đến hoặc qua thời gian khởi hành nên không thể hủy.";
            }
        }

        // Tính dự kiến phí phạt nếu hủy ngay hôm nay
        Long soNgayTruocKhoiHanh = null;
        Integer phanTramPhatDuKien = null;
        BigDecimal duKienPhiPhat = BigDecimal.ZERO;
        BigDecimal thanhTien = d.getThanhTien() != null ? d.getThanhTien() : BigDecimal.ZERO;
        BigDecimal duKienTienHoan = thanhTien;

        if (earliestDeparture != null) {
            soNgayTruocKhoiHanh = ChronoUnit.DAYS.between(LocalDate.now(), earliestDeparture.toLocalDate());
            if (soNgayTruocKhoiHanh >= 30) {
                phanTramPhatDuKien = 0;
                duKienPhiPhat = BigDecimal.ZERO;
            } else if (soNgayTruocKhoiHanh >= 15) {
                phanTramPhatDuKien = 50;
                duKienPhiPhat = thanhTien.multiply(new BigDecimal("0.5"));
            } else {
                phanTramPhatDuKien = 100;
                duKienPhiPhat = thanhTien;
            }
            duKienTienHoan = thanhTien.subtract(duKienPhiPhat).max(BigDecimal.ZERO);
        }

        BigDecimal soTienHoan = calcSoTienHoan(d);
        boolean daHoanTien = Boolean.TRUE.equals(d.getDaHoanTien());
        boolean canHoanTien = d.getTrangThai() == TrangThaiDonHang.DA_HUY
                && soTienHoan.compareTo(BigDecimal.ZERO) > 0
                && !daHoanTien;

        List<ChiTietDonHang> chiTiets = chiTietDonHangRepository.findByDonHang_MaDonHang(d.getMaDonHang());
        List<AdminOrderDetailResponse.ChiTietItem> chiTietItems = chiTiets
                .stream()
                .map(ct -> {
                    LichKhoiHanh lkh = ct.getLichKhoiHanh();
                    Tour tour = lkh != null ? lkh.getTour() : null;
                    KhachSan ks = lkh != null ? lkh.getKhachSan() : null;

                    List<HanhKhach> hanhKhachList = hanhKhachRepository.findByChiTietDonHang_MaChiTiet(ct.getMaChiTiet());
                    List<AdminOrderDetailResponse.HanhKhachItem> hkItems = hanhKhachList
                            .stream()
                            .map(hk -> AdminOrderDetailResponse.HanhKhachItem.builder()
                                    .maHanhKhach(hk.getMaHanhKhach())
                                    .hoTen(hk.getHoTen())
                                    .loaiHanhKhach(hk.getLoaiHanhKhach() != null ? hk.getLoaiHanhKhach().name() : null)
                                    .ngaySinh(hk.getNgaySinh())
                                    .gioiTinh(hk.getGioiTinh())
                                    .cccdHoChieu(hk.getCccdHoChieu())
                                    .build())
                            .toList();

                    return AdminOrderDetailResponse.ChiTietItem.builder()
                            .maChiTiet(ct.getMaChiTiet())
                            .maTour(tour != null ? tour.getMaTour() : null)
                            .tenTour(tour != null ? tour.getTenTour() : null)
                            .anhTour(tour != null ? tour.getHinhAnhChinh() : null)
                            .maLichKhoiHanh(lkh != null ? lkh.getMaLichKhoiHanh() : null)
                            .ngayKhoiHanh(lkh != null ? lkh.getNgayKhoiHanh() : null)
                            .ngayKetThuc(lkh != null ? lkh.getNgayKetThuc() : null)
                            .tenKhachSan(ks != null ? ks.getTenKhachSan() : null)
                            .soLuongNguoiLon(ct.getSoLuongNguoiLon())
                            .soLuongTreEm(ct.getSoLuongTreEm())
                            .soLuongEmBe(ct.getSoLuongEmBe())
                            .donGiaNguoiLon(ct.getDonGiaNguoiLon())
                            .donGiaTreEm(ct.getDonGiaTreEm())
                            .donGiaEmBe(ct.getDonGiaEmBe())
                            .thanhTienChiTiet(ct.tinhTongTienChiTiet())
                            .ghiChu(ct.getGhiChu())
                            .hanhKhachs(hkItems)
                            .build();
                })
                .toList();

        List<AdminOrderDetailResponse.ThanhToanItem> thanhToanItems = thanhToanRepository.findAllByDonHang_MaDonHang(d.getMaDonHang())
                .stream()
                .sorted(Comparator.comparing(ThanhToan::getThoiGian, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(tt -> AdminOrderDetailResponse.ThanhToanItem.builder()
                        .maThanhToan(tt.getMaThanhToan())
                        .phuongThuc(tt.getPhuongThuc())
                        .maGiaoDich(tt.getMaGiaoDich())
                        .soTien(tt.getSoTien())
                        .trangThai(tt.getTrangThai())
                        .thoiGian(tt.getThoiGian())
                        .build())
                .toList();

        return AdminOrderDetailResponse.builder()
                .maDonHang(d.getMaDonHang())
                .ngayDat(d.getNgayDat())
                .tongTien(d.getTongTien())
                .tienGiam(d.getTienGiam())
                .thanhTien(d.getThanhTien())
                .trangThai(d.getTrangThai() != null ? d.getTrangThai().name() : null)
                .tenTrangThai(getTenTrangThai(d.getTrangThai()))
                .ghiChu(d.getGhiChu())
                .maCodeKhuyenMai(d.getKhuyenMai() != null ? d.getKhuyenMai().getTenChuongTrinh() : null)
                .maNguoiDung(u != null ? u.getMaNguoiDung() : null)
                .tenKhachHang(u != null ? u.getHoTen() : null)
                .emailKhachHang(u != null ? u.getEmail() : null)
                .soDienThoaiKhachHang(u != null ? u.getSoDienThoai() : null)
                .ngayHuy(d.getNgayHuy())
                .lyDoHuy(d.getLyDoHuy())
                .tienPhatHuy(d.getTienPhatHuy())
                .soTienHoan(soTienHoan)
                .nganHangHoanTien(d.getNganHangHoanTien())
                .tenChuTaiKhoan(d.getTenChuTaiKhoan())
                .soTaiKhoanHoanTien(d.getSoTaiKhoanHoanTien())
                .daHoanTien(daHoanTien)
                .canHoanTien(canHoanTien)
                .qrHoanTienUrl(buildVietQrUrl(d, soTienHoan))
                .coTheHuy(coTheHuy)
                .lyDoKhongTheHuy(lyDoKhongTheHuy)
                .soNgayTruocKhoiHanh(soNgayTruocKhoiHanh)
                .phanTramPhatDuKien(phanTramPhatDuKien)
                .duKienPhiPhat(duKienPhiPhat)
                .duKienTienHoan(duKienTienHoan)
                .chiTietDonHangs(chiTietItems)
                .thanhToans(thanhToanItems)
                .build();
    }
}
