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
        String tuKhoaLoc = (tuKhoa != null && !tuKhoa.trim().isEmpty()) ? tuKhoa.trim() : null;
        TrangThaiDonHang trangThaiEnum = docTrangThai(trangThai);
        int soTrang = Math.max(trang, 0);
        int kichThuoc = Math.min(Math.max(size, 1), 100);

        Pageable phanTrang = PageRequest.of(soTrang, kichThuoc, Sort.by(Sort.Direction.DESC, "maDonHang"));
        return donHangRepository.searchAdminOrders(tuKhoaLoc, trangThaiEnum, daHoanTien, phanTrang)
                .map(this::chuyenSangTomTat);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminOrderDetailResponse getOrderDetail(Long maDonHang) {
        DonHang donHang = timDonHangHoacBaoLoi(maDonHang);
        return chuyenSangChiTiet(donHang);
    }

    @Override
    @Transactional
    public AdminOrderDetailResponse cancelOrder(Long maDonHang, AdminCancelOrderRequest yeuCau) {
        DonHang donHang = timDonHangHoacBaoLoi(maDonHang);

        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            throw new RuntimeException("Không thể hủy đơn đặt tour đã hủy hoặc đã khởi hành");
        }

        LocalDateTime ngayKhoiHanhSomNhat = timNgayKhoiHanhSomNhat(donHang);
        if (ngayKhoiHanhSomNhat != null && !ngayKhoiHanhSomNhat.isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Không thể hủy đơn đặt tour đã hủy hoặc đã khởi hành");
        }

        donHang.setNgayHuy(LocalDateTime.now());

        boolean mienPhiPhat = Boolean.TRUE.equals(yeuCau.getMienPhiPhat());
        BigDecimal tienPhatHuy;
        if (mienPhiPhat || ngayKhoiHanhSomNhat == null) {
            tienPhatHuy = BigDecimal.ZERO;
        } else {
            tienPhatHuy = donHang.tinhPhiHuyTour(ngayKhoiHanhSomNhat.toLocalDate());
        }

        BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
        BigDecimal soTienHoan = thanhTien.subtract(tienPhatHuy).max(BigDecimal.ZERO);

        String nganHang = catChuoiHoacNull(yeuCau.getNganHangHoanTien());
        String chuTaiKhoan = catChuoiHoacNull(yeuCau.getTenChuTaiKhoan());
        String soTaiKhoan = catChuoiHoacNull(yeuCau.getSoTaiKhoanHoanTien());

        // neu co tien hoan thi bat buoc phai co thong tin tai khoan nhan
        if (soTienHoan.compareTo(BigDecimal.ZERO) > 0) {
            Map<String, String> loiTruong = new LinkedHashMap<>();
            if (nganHang == null) {
                loiTruong.put("nganHangHoanTien", "Vui lòng chọn hoặc nhập ngân hàng hoàn tiền");
            }
            if (chuTaiKhoan == null) {
                loiTruong.put("tenChuTaiKhoan", "Vui lòng nhập tên chủ tài khoản nhận hoàn tiền");
            }
            if (soTaiKhoan == null) {
                loiTruong.put("soTaiKhoanHoanTien", "Vui lòng nhập số tài khoản nhận hoàn tiền");
            }
            if (!loiTruong.isEmpty()) {
                throw new FieldValidationException(loiTruong);
            }
        }

        donHang.setTrangThai(TrangThaiDonHang.DA_HUY);
        donHang.setLyDoHuy(catChuoiHoacNull(yeuCau.getLyDoHuy()));
        donHang.setTienPhatHuy(tienPhatHuy);
        donHang.setNganHangHoanTien(nganHang);
        donHang.setTenChuTaiKhoan(chuTaiKhoan);
        donHang.setSoTaiKhoanHoanTien(soTaiKhoan);
        donHang.setDaHoanTien(false);

        // tra lai so cho cho lich khoi hanh
        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        for (ChiTietDonHang chiTiet : dsChiTiet) {
            LichKhoiHanh lichKhoiHanh = chiTiet.getLichKhoiHanh();
            int tongSoKhach = chiTiet.tinhTongSoLuongHanhKhach();
            if (lichKhoiHanh != null && tongSoKhach > 0) {
                lichKhoiHanh.hoanTraSoChoConLai(tongSoKhach);
                lichKhoiHanhRepository.save(lichKhoiHanh);
            }
        }

        DonHang donDaLuu = donHangRepository.save(donHang);
        return chuyenSangChiTiet(donDaLuu);
    }

    @Override
    @Transactional
    public AdminOrderDetailResponse confirmRefund(Long maDonHang) {
        DonHang donHang = timDonHangHoacBaoLoi(maDonHang);

        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) {
            throw new RuntimeException("Chỉ có thể xác nhận hoàn tiền cho đơn hàng đã hủy");
        }

        BigDecimal soTienHoan = tinhSoTienHoan(donHang);
        if (soTienHoan.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Đơn hàng này không phát sinh số tiền cần hoàn");
        }

        if (Boolean.TRUE.equals(donHang.getDaHoanTien())) {
            throw new RuntimeException("Đơn hàng này đã được xác nhận hoàn tiền trước đó");
        }

        donHang.setDaHoanTien(true);
        DonHang donDaLuu = donHangRepository.save(donHang);
        return chuyenSangChiTiet(donDaLuu);
    }

    private DonHang timDonHangHoacBaoLoi(Long maDonHang) {
        return donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn hàng với mã: " + maDonHang));
    }

    private TrangThaiDonHang docTrangThai(String trangThai) {
        if (trangThai == null || trangThai.trim().isEmpty()) {
            return null;
        }
        try {
            return TrangThaiDonHang.valueOf(trangThai.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Trạng thái đơn hàng không hợp lệ: " + trangThai);
        }
    }

    private String layTenTrangThai(TrangThaiDonHang trangThai) {
        if (trangThai == null) return "";
        return switch (trangThai) {
            case CHO_XU_LY -> "Chờ xử lý";
            case DA_XAC_NHAN -> "Đã xác nhận";
            case DA_HUY -> "Đã hủy";
        };
    }

    private LocalDateTime timNgayKhoiHanhSomNhat(DonHang donHang) {
        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        if (dsChiTiet.isEmpty()) {
            return null;
        }
        return dsChiTiet.stream()
                .map(ChiTietDonHang::getLichKhoiHanh)
                .filter(Objects::nonNull)
                .map(LichKhoiHanh::getNgayKhoiHanh)
                .filter(Objects::nonNull)
                .min(LocalDateTime::compareTo)
                .orElse(null);
    }

    private BigDecimal tinhSoTienHoan(DonHang donHang) {
        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) {
            return BigDecimal.ZERO;
        }
        BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
        BigDecimal tienPhat = donHang.getTienPhatHuy() != null ? donHang.getTienPhatHuy() : BigDecimal.ZERO;
        return thanhTien.subtract(tienPhat).max(BigDecimal.ZERO);
    }

    private boolean kiemTraCoTheHuy(DonHang donHang, LocalDateTime ngayKhoiHanhSomNhat) {
        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            return false;
        }
        return ngayKhoiHanhSomNhat == null || ngayKhoiHanhSomNhat.isAfter(LocalDateTime.now());
    }

    // tao link ma QR de admin quet chuyen khoan hoan tien cho khach
    private String taoLinkQrHoanTien(DonHang donHang, BigDecimal soTienHoan) {
        if (donHang.getTrangThai() != TrangThaiDonHang.DA_HUY) return null;
        if (soTienHoan == null || soTienHoan.compareTo(BigDecimal.ZERO) <= 0) return null;

        String nganHang = catChuoiHoacNull(donHang.getNganHangHoanTien());
        String soTaiKhoan = catChuoiHoacNull(donHang.getSoTaiKhoanHoanTien());
        if (nganHang == null || soTaiKhoan == null) return null;

        String maNganHang = nganHang.replaceAll("\\s+", "");
        String taiKhoanSach = soTaiKhoan.replaceAll("\\s+", "");
        long soTien = soTienHoan.longValue();
        String noiDungChuyen = maHoaUrl("Hoan tien don " + donHang.getMaDonHang());
        String chuTaiKhoan = catChuoiHoacNull(donHang.getTenChuTaiKhoan());

        StringBuilder link = new StringBuilder();
        link.append("https://img.vietqr.io/image/")
                .append(maHoaUrl(maNganHang))
                .append("-")
                .append(maHoaUrl(taiKhoanSach))
                .append("-compact2.png?amount=")
                .append(soTien)
                .append("&addInfo=")
                .append(noiDungChuyen);

        if (chuTaiKhoan != null) {
            link.append("&accountName=").append(maHoaUrl(chuTaiKhoan));
        }
        return link.toString();
    }

    private String maHoaUrl(String giaTri) {
        return URLEncoder.encode(giaTri, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private String catChuoiHoacNull(String giaTri) {
        if (giaTri == null) return null;
        String daCat = giaTri.trim();
        return daCat.isEmpty() ? null : daCat;
    }

    private AdminOrderSummaryResponse chuyenSangTomTat(DonHang donHang) {
        NguoiDung khachHang = donHang.getNguoiDung();
        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());

        int tongSoKhach = dsChiTiet.stream().mapToInt(ChiTietDonHang::tinhTongSoLuongHanhKhach).sum();
        LocalDateTime ngayKhoiHanhSomNhat = timNgayKhoiHanhSomNhat(donHang);

        String tenTour = dsChiTiet.stream()
                .map(ChiTietDonHang::getLichKhoiHanh)
                .filter(Objects::nonNull)
                .map(LichKhoiHanh::getTour)
                .filter(Objects::nonNull)
                .map(Tour::getTenTour)
                .filter(Objects::nonNull)
                .distinct()
                .reduce((a, b) -> a + ", " + b)
                .orElse("Chưa xác định");

        BigDecimal soTienHoan = tinhSoTienHoan(donHang);
        boolean daHoanTien = Boolean.TRUE.equals(donHang.getDaHoanTien());
        boolean canHoanTien = donHang.getTrangThai() == TrangThaiDonHang.DA_HUY
                && soTienHoan.compareTo(BigDecimal.ZERO) > 0
                && !daHoanTien;

        return AdminOrderSummaryResponse.builder()
                .maDonHang(donHang.getMaDonHang())
                .ngayDat(donHang.getNgayDat())
                .tenKhachHang(khachHang != null ? khachHang.getHoTen() : null)
                .emailKhachHang(khachHang != null ? khachHang.getEmail() : null)
                .soDienThoaiKhachHang(khachHang != null ? khachHang.getSoDienThoai() : null)
                .tenTour(tenTour)
                .ngayKhoiHanh(ngayKhoiHanhSomNhat)
                .tongSoKhach(tongSoKhach)
                .tongTien(donHang.getTongTien())
                .tienGiam(donHang.getTienGiam())
                .thanhTien(donHang.getThanhTien())
                .trangThai(donHang.getTrangThai() != null ? donHang.getTrangThai().name() : null)
                .tenTrangThai(layTenTrangThai(donHang.getTrangThai()))
                .tienPhatHuy(donHang.getTienPhatHuy())
                .soTienHoan(soTienHoan)
                .daHoanTien(daHoanTien)
                .coTheHuy(kiemTraCoTheHuy(donHang, ngayKhoiHanhSomNhat))
                .canHoanTien(canHoanTien)
                .build();
    }

    private AdminOrderDetailResponse chuyenSangChiTiet(DonHang donHang) {
        NguoiDung khachHang = donHang.getNguoiDung();
        LocalDateTime ngayKhoiHanhSomNhat = timNgayKhoiHanhSomNhat(donHang);
        boolean coTheHuy = kiemTraCoTheHuy(donHang, ngayKhoiHanhSomNhat);

        String lyDoKhongTheHuy = null;
        if (!coTheHuy) {
            if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
                lyDoKhongTheHuy = "Đơn đặt tour đã được hủy trước đó.";
            } else {
                lyDoKhongTheHuy = "Tour đã đến hoặc qua thời gian khởi hành nên không thể hủy.";
            }
        }

        // tinh truoc phi phat neu huy hom nay
        Long soNgayTruocKhoiHanh = null;
        Integer phanTramPhatDuKien = null;
        BigDecimal duKienPhiPhat = BigDecimal.ZERO;
        BigDecimal thanhTien = donHang.getThanhTien() != null ? donHang.getThanhTien() : BigDecimal.ZERO;
        BigDecimal duKienTienHoan = thanhTien;

        if (ngayKhoiHanhSomNhat != null) {
            soNgayTruocKhoiHanh = ChronoUnit.DAYS.between(LocalDate.now(), ngayKhoiHanhSomNhat.toLocalDate());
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

        BigDecimal soTienHoan = tinhSoTienHoan(donHang);
        boolean daHoanTien = Boolean.TRUE.equals(donHang.getDaHoanTien());
        boolean canHoanTien = donHang.getTrangThai() == TrangThaiDonHang.DA_HUY
                && soTienHoan.compareTo(BigDecimal.ZERO) > 0
                && !daHoanTien;

        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        List<AdminOrderDetailResponse.ChiTietItem> dsChiTietTraVe = dsChiTiet
                .stream()
                .map(chiTiet -> {
                    LichKhoiHanh lichKhoiHanh = chiTiet.getLichKhoiHanh();
                    Tour tour = lichKhoiHanh != null ? lichKhoiHanh.getTour() : null;
                    KhachSan khachSan = lichKhoiHanh != null ? lichKhoiHanh.getKhachSan() : null;

                    List<HanhKhach> dsHanhKhach = hanhKhachRepository.findByChiTietDonHang_MaChiTiet(chiTiet.getMaChiTiet());
                    List<AdminOrderDetailResponse.HanhKhachItem> dsHanhKhachTraVe = dsHanhKhach
                            .stream()
                            .map(hanhKhach -> AdminOrderDetailResponse.HanhKhachItem.builder()
                                    .maHanhKhach(hanhKhach.getMaHanhKhach())
                                    .hoTen(hanhKhach.getHoTen())
                                    .loaiHanhKhach(hanhKhach.getLoaiHanhKhach() != null ? hanhKhach.getLoaiHanhKhach().name() : null)
                                    .ngaySinh(hanhKhach.getNgaySinh())
                                    .gioiTinh(hanhKhach.getGioiTinh())
                                    .cccdHoChieu(hanhKhach.getCccdHoChieu())
                                    .build())
                            .toList();

                    return AdminOrderDetailResponse.ChiTietItem.builder()
                            .maChiTiet(chiTiet.getMaChiTiet())
                            .maTour(tour != null ? tour.getMaTour() : null)
                            .tenTour(tour != null ? tour.getTenTour() : null)
                            .anhTour(tour != null ? tour.getHinhAnhChinh() : null)
                            .maLichKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getMaLichKhoiHanh() : null)
                            .ngayKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getNgayKhoiHanh() : null)
                            .ngayKetThuc(lichKhoiHanh != null ? lichKhoiHanh.getNgayKetThuc() : null)
                            .tenKhachSan(khachSan != null ? khachSan.getTenKhachSan() : null)
                            .soLuongNguoiLon(chiTiet.getSoLuongNguoiLon())
                            .soLuongTreEm(chiTiet.getSoLuongTreEm())
                            .soLuongEmBe(chiTiet.getSoLuongEmBe())
                            .donGiaNguoiLon(chiTiet.getDonGiaNguoiLon())
                            .donGiaTreEm(chiTiet.getDonGiaTreEm())
                            .donGiaEmBe(chiTiet.getDonGiaEmBe())
                            .thanhTienChiTiet(chiTiet.tinhTongTienChiTiet())
                            .ghiChu(chiTiet.getGhiChu())
                            .hanhKhachs(dsHanhKhachTraVe)
                            .build();
                })
                .toList();

        List<AdminOrderDetailResponse.ThanhToanItem> dsThanhToanTraVe = thanhToanRepository
                .findAllByDonHang_MaDonHang(donHang.getMaDonHang())
                .stream()
                .sorted(Comparator.comparing(ThanhToan::getThoiGian, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(thanhToan -> AdminOrderDetailResponse.ThanhToanItem.builder()
                        .maThanhToan(thanhToan.getMaThanhToan())
                        .phuongThuc(thanhToan.getPhuongThuc())
                        .maGiaoDich(thanhToan.getMaGiaoDich())
                        .soTien(thanhToan.getSoTien())
                        .trangThai(thanhToan.getTrangThai())
                        .thoiGian(thanhToan.getThoiGian())
                        .build())
                .toList();

        return AdminOrderDetailResponse.builder()
                .maDonHang(donHang.getMaDonHang())
                .ngayDat(donHang.getNgayDat())
                .tongTien(donHang.getTongTien())
                .tienGiam(donHang.getTienGiam())
                .thanhTien(donHang.getThanhTien())
                .trangThai(donHang.getTrangThai() != null ? donHang.getTrangThai().name() : null)
                .tenTrangThai(layTenTrangThai(donHang.getTrangThai()))
                .ghiChu(donHang.getGhiChu())
                .maCodeKhuyenMai(donHang.getKhuyenMai() != null ? donHang.getKhuyenMai().getTenChuongTrinh() : null)
                .maNguoiDung(khachHang != null ? khachHang.getMaNguoiDung() : null)
                .tenKhachHang(khachHang != null ? khachHang.getHoTen() : null)
                .emailKhachHang(khachHang != null ? khachHang.getEmail() : null)
                .soDienThoaiKhachHang(khachHang != null ? khachHang.getSoDienThoai() : null)
                .ngayHuy(donHang.getNgayHuy())
                .lyDoHuy(donHang.getLyDoHuy())
                .tienPhatHuy(donHang.getTienPhatHuy())
                .soTienHoan(soTienHoan)
                .nganHangHoanTien(donHang.getNganHangHoanTien())
                .tenChuTaiKhoan(donHang.getTenChuTaiKhoan())
                .soTaiKhoanHoanTien(donHang.getSoTaiKhoanHoanTien())
                .daHoanTien(daHoanTien)
                .canHoanTien(canHoanTien)
                .qrHoanTienUrl(taoLinkQrHoanTien(donHang, soTienHoan))
                .coTheHuy(coTheHuy)
                .lyDoKhongTheHuy(lyDoKhongTheHuy)
                .soNgayTruocKhoiHanh(soNgayTruocKhoiHanh)
                .phanTramPhatDuKien(phanTramPhatDuKien)
                .duKienPhiPhat(duKienPhiPhat)
                .duKienTienHoan(duKienTienHoan)
                .chiTietDonHangs(dsChiTietTraVe)
                .thanhToans(dsThanhToanTraVe)
                .build();
    }
}
