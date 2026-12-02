package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.DanhGiaDonHangRequest;
import iuh.fit.backend.dto.request.DoiLichDonHangRequest;
import iuh.fit.backend.dto.request.HuyDonKhachHangRequest;
import iuh.fit.backend.dto.response.ChiTietDonHangKhachResponse;
import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.dto.response.TomTatDonHangKhachResponse;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.exception.FieldValidationException;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.service.DonHangKhachHangService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class DonHangKhachHangServiceImpl implements DonHangKhachHangService {

    private static final BigDecimal PHI_DOI_LICH = new BigDecimal("200000");
    private static final Pattern MAU_SO_TAI_KHOAN = Pattern.compile("^[0-9]{6,20}$");
    private static final Pattern MAU_HO_TEN = Pattern.compile("^[\\p{L}\\s]{2,100}$");
    private static final Pattern MAU_CCCD = Pattern.compile("^([0-9]{12}|[A-Z][0-9]{7,8})$");

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final HanhKhachRepository hanhKhachRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final DanhGiaRepository danhGiaRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TomTatDonHangKhachResponse> layDanhSachDonCuaToi(Long maNguoiDung, String trangThai) {
        boolean locHoanThanh = trangThai != null && "HOAN_THANH".equalsIgnoreCase(trangThai.trim());
        TrangThaiDonHang trangThaiLoc = locHoanThanh ? null : docTrangThai(trangThai);
        List<DonHang> dsDonHang = donHangRepository.findByNguoiDung_MaNguoiDungOrderByNgayDatDesc(maNguoiDung);

        List<TomTatDonHangKhachResponse> ketQua = new ArrayList<>();
        LocalDate homNay = LocalDate.now();

        for (DonHang donHang : dsDonHang) {
            if (trangThaiLoc != null && donHang.getTrangThai() != trangThaiLoc) {
                continue;
            }

            List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
            ChiTietDonHang chiTietDau = dsChiTiet.isEmpty() ? null : dsChiTiet.get(0);
            LichKhoiHanh lichKhoiHanh = chiTietDau != null ? chiTietDau.getLichKhoiHanh() : null;
            Tour tour = lichKhoiHanh != null ? lichKhoiHanh.getTour() : null;

            boolean daHoanThanh = donHang.getTrangThai() == TrangThaiDonHang.DA_XAC_NHAN
                    && lichKhoiHanh != null
                    && lichKhoiHanh.getTrangThai() == TrangThaiLichKhoiHanh.HOAN_THANH;

            if (locHoanThanh && !daHoanThanh) {
                continue;
            }

            Optional<DanhGia> danhGiaOpt = danhGiaRepository
                    .findTopByDonHang_MaDonHangOrderByMaDanhGiaDesc(donHang.getMaDonHang());
            boolean daDanhGia = danhGiaOpt.isPresent();
            boolean coTheDanhGia = daHoanThanh && !daDanhGia;
            DanhGiaDTO danhGiaDto = danhGiaOpt.map(dg -> new DanhGiaDTO(
                    dg.getMaDanhGia(),
                    donHang.getNguoiDung() != null ? donHang.getNguoiDung().getHoTen() : "Khách hàng",
                    tour != null ? tour.getTenTour() : "Tour du lịch",
                    dg.getSoSao(),
                    dg.getBinhLuan(),
                    dg.getNgayTao()
            )).orElse(null);

            int tongSoKhach = dsChiTiet.stream()
                    .mapToInt(ct -> laySoAnToan(ct.getSoLuongNguoiLon())
                            + laySoAnToan(ct.getSoLuongTreEm())
                            + laySoAnToan(ct.getSoLuongEmBe()))
                    .sum();

            boolean chuaHuy = donHang.getTrangThai() != TrangThaiDonHang.DA_HUY;
            LocalDate ngayDi = lichKhoiHanh != null && lichKhoiHanh.getNgayKhoiHanh() != null
                    ? lichKhoiHanh.getNgayKhoiHanh().toLocalDate()
                    : null;
            long soNgayConLai = ngayDi != null ? ChronoUnit.DAYS.between(homNay, ngayDi) : -1;

            boolean coTheHuy = chuaHuy && !daHoanThanh && ngayDi != null && soNgayConLai > 0;
            boolean coTheDoiLich = chuaHuy && !daHoanThanh && ngayDi != null && soNgayConLai >= 7;

            BigDecimal tienPhat = donHang.getTienPhatHuy() != null ? donHang.getTienPhatHuy() : BigDecimal.ZERO;
            BigDecimal soTienHoan = donHang.getTrangThai() == TrangThaiDonHang.DA_HUY
                    ? layTienAnToan(donHang.getThanhTien()).subtract(tienPhat).max(BigDecimal.ZERO)
                    : BigDecimal.ZERO;

            String phuongThucThanhToan = thanhToanRepository
                    .findTopByDonHang_MaDonHangOrderByThoiGianDesc(donHang.getMaDonHang())
                    .map(tt -> tt.getPhuongThuc() != null ? tt.getPhuongThuc().name() : "CHUYEN_KHOAN")
                    .orElse("CHUYEN_KHOAN");

            ketQua.add(TomTatDonHangKhachResponse.builder()
                    .maDonHang(donHang.getMaDonHang())
                    .ngayDat(donHang.getNgayDat())
                    .tongTien(donHang.getTongTien())
                    .tienGiam(donHang.getTienGiam())
                    .thanhTien(donHang.getThanhTien())
                    .trangThai(donHang.getTrangThai().name())
                    .tenTrangThai(daHoanThanh ? "Hoàn thành" : dinhDangTrangThai(donHang.getTrangThai()))
                    .phuongThucThanhToan(phuongThucThanhToan)
                    .maTour(tour != null ? tour.getMaTour() : null)
                    .tenTour(tour != null ? tour.getTenTour() : "Tour du lịch")
                    .hinhAnhTour(tour != null ? tour.getHinhAnhChinh() : null)
                    .maLichKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getMaLichKhoiHanh() : null)
                    .ngayKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getNgayKhoiHanh() : null)
                    .ngayKetThuc(lichKhoiHanh != null ? lichKhoiHanh.getNgayKetThuc() : null)
                    .tongSoKhach(tongSoKhach)
                    .tienPhatHuy(tienPhat)
                    .soTienHoan(soTienHoan)
                    .daHoanTien(Boolean.TRUE.equals(donHang.getDaHoanTien()))
                    .coTheHuy(coTheHuy)
                    .coTheDoiLich(coTheDoiLich)
                    .daHoanThanh(daHoanThanh)
                    .daDanhGia(daDanhGia)
                    .coTheDanhGia(coTheDanhGia)
                    .danhGia(danhGiaDto)
                    .build());
        }

        return ketQua;
    }

    @Override
    @Transactional
    public DanhGiaDTO guiDanhGiaDonHang(Long maNguoiDung, Long maDonHang, DanhGiaDonHangRequest yeuCau) {
        DonHang donHang = timDonCuaKhach(maNguoiDung, maDonHang);

        if (donHang.getTrangThai() != TrangThaiDonHang.DA_XAC_NHAN) {
            throw new IllegalArgumentException("Chỉ có thể đánh giá các đơn hàng đã xác nhận.");
        }

        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(maDonHang);
        LichKhoiHanh lich = dsChiTiet.isEmpty() ? null : dsChiTiet.get(0).getLichKhoiHanh();
        Tour tour = lich != null ? lich.getTour() : null;
        if (lich == null || tour == null) {
            throw new IllegalArgumentException("Không tìm thấy thông tin tour của đơn hàng này.");
        }

        if (lich.getTrangThai() != TrangThaiLichKhoiHanh.HOAN_THANH) {
            throw new IllegalArgumentException("Bạn chỉ có thể đánh giá khi lịch khởi hành đã hoàn thành.");
        }

        if (danhGiaRepository.existsByDonHang_MaDonHang(maDonHang)) {
            throw new IllegalArgumentException("Đơn hàng này đã được đánh giá rồi.");
        }

        Map<String, String> loi = new LinkedHashMap<>();
        Integer soSao = yeuCau != null ? yeuCau.getSoSao() : null;
        String binhLuan = yeuCau != null && yeuCau.getBinhLuan() != null ? yeuCau.getBinhLuan().trim() : "";

        if (soSao == null || soSao < 1 || soSao > 5) {
            loi.put("soSao", "Vui lòng chọn số sao từ 1 đến 5.");
        }
        if (binhLuan.length() > 1000) {
            loi.put("binhLuan", "Nội dung đánh giá không được vượt quá 1000 ký tự.");
        }
        if (!loi.isEmpty()) {
            throw new FieldValidationException(loi);
        }

        DanhGia danhGia = new DanhGia();
        danhGia.setSoSao(soSao);
        danhGia.setBinhLuan(binhLuan);
        danhGia.setNgayTao(LocalDate.now());
        danhGia.setNguoiDung(donHang.getNguoiDung());
        danhGia.setTour(tour);
        danhGia.setDonHang(donHang);

        DanhGia daLuu = danhGiaRepository.save(danhGia);
        return new DanhGiaDTO(
                daLuu.getMaDanhGia(),
                donHang.getNguoiDung() != null ? donHang.getNguoiDung().getHoTen() : "Khách hàng",
                tour.getTenTour(),
                daLuu.getSoSao(),
                daLuu.getBinhLuan(),
                daLuu.getNgayTao()
        );
    }

    @Override
    @Transactional
    public DanhGiaDTO capNhatDanhGiaDonHang(Long maNguoiDung, Long maDonHang, DanhGiaDonHangRequest yeuCau) {
        DonHang donHang = timDonCuaKhach(maNguoiDung, maDonHang);

        DanhGia danhGia = danhGiaRepository
                .findTopByDonHang_MaDonHangOrderByMaDanhGiaDesc(maDonHang)
                .orElseThrow(() -> new NotFoundException("Đơn hàng này chưa có đánh giá để chỉnh sửa."));

        Map<String, String> loi = new LinkedHashMap<>();
        Integer soSao = yeuCau != null ? yeuCau.getSoSao() : null;
        String binhLuan = yeuCau != null && yeuCau.getBinhLuan() != null ? yeuCau.getBinhLuan().trim() : "";

        if (soSao == null || soSao < 1 || soSao > 5) {
            loi.put("soSao", "Vui lòng chọn số sao từ 1 đến 5.");
        }
        if (binhLuan.length() > 1000) {
            loi.put("binhLuan", "Nội dung đánh giá không được vượt quá 1000 ký tự.");
        }
        if (!loi.isEmpty()) {
            throw new FieldValidationException(loi);
        }

        danhGia.setSoSao(soSao);
        danhGia.setBinhLuan(binhLuan);
        danhGia.setNgayTao(LocalDate.now());

        DanhGia daLuu = danhGiaRepository.save(danhGia);
        Tour tour = daLuu.getTour();
        return new DanhGiaDTO(
                daLuu.getMaDanhGia(),
                donHang.getNguoiDung() != null ? donHang.getNguoiDung().getHoTen() : "Khách hàng",
                tour != null ? tour.getTenTour() : "Tour du lịch",
                daLuu.getSoSao(),
                daLuu.getBinhLuan(),
                daLuu.getNgayTao()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ChiTietDonHangKhachResponse layChiTietDonCuaToi(Long maNguoiDung, Long maDonHang) {
        DonHang donHang = timDonCuaKhach(maNguoiDung, maDonHang);
        return taoChiTietResponse(donHang);
    }

    @Override
    @Transactional
    public ChiTietDonHangKhachResponse huyDonCuaToi(Long maNguoiDung, Long maDonHang, HuyDonKhachHangRequest yeuCau) {
        DonHang donHang = timDonCuaKhach(maNguoiDung, maDonHang);

        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            throw new IllegalArgumentException("Đơn đặt tour này đã ở trạng thái đã hủy.");
        }

        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        ChiTietDonHang chiTietDau = dsChiTiet.isEmpty() ? null : dsChiTiet.get(0);
        LichKhoiHanh lichKhoiHanh = chiTietDau != null ? chiTietDau.getLichKhoiHanh() : null;

        if (lichKhoiHanh == null || lichKhoiHanh.getNgayKhoiHanh() == null) {
            throw new IllegalArgumentException("Không xác định được lịch khởi hành của đơn hàng.");
        }

        LocalDate homNay = LocalDate.now();
        LocalDate ngayDi = lichKhoiHanh.getNgayKhoiHanh().toLocalDate();
        if (!ngayDi.isAfter(homNay)) {
            throw new IllegalArgumentException("Không thể hủy đơn hàng đã hoặc đang khởi hành.");
        }

        BigDecimal thanhTien = layTienAnToan(donHang.getThanhTien());
        BigDecimal phiPhat = tinhPhiPhatDuKien(thanhTien, ngayDi, homNay);
        BigDecimal soTienHoan = thanhTien.subtract(phiPhat).max(BigDecimal.ZERO);

        Map<String, String> loiNhap = new LinkedHashMap<>();
        String lyDo = yeuCau != null && yeuCau.getLyDoHuy() != null ? yeuCau.getLyDoHuy().trim() : "";
        if (lyDo.length() > 1000) {
            loiNhap.put("lyDoHuy", "Lý do hủy tour không được vượt quá 1000 ký tự.");
        }

        boolean daThanhToan = donHang.getTrangThai() == TrangThaiDonHang.DA_XAC_NHAN;
        String nganHang = yeuCau != null && yeuCau.getNganHangHoanTien() != null ? yeuCau.getNganHangHoanTien().trim() : "";
        String chuTK = yeuCau != null && yeuCau.getTenChuTaiKhoan() != null ? yeuCau.getTenChuTaiKhoan().trim() : "";
        String soTK = yeuCau != null && yeuCau.getSoTaiKhoanHoanTien() != null ? yeuCau.getSoTaiKhoanHoanTien().trim() : "";

        if (daThanhToan && soTienHoan.compareTo(BigDecimal.ZERO) > 0) {
            if (nganHang.isEmpty()) {
                loiNhap.put("nganHangHoanTien", "Vui lòng nhập tên ngân hàng nhận hoàn tiền.");
            }
            if (chuTK.isEmpty()) {
                loiNhap.put("tenChuTaiKhoan", "Vui lòng nhập tên chủ tài khoản.");
            }
            if (soTK.isEmpty() || !MAU_SO_TAI_KHOAN.matcher(soTK).matches()) {
                loiNhap.put("soTaiKhoanHoanTien", "Số tài khoản ngân hàng phải gồm từ 6 đến 20 chữ số.");
            }
        }

        if (!loiNhap.isEmpty()) {
            throw new FieldValidationException(loiNhap);
        }

        donHang.setTrangThai(TrangThaiDonHang.DA_HUY);
        donHang.setNgayHuy(LocalDateTime.now());
        donHang.setLyDoHuy(lyDo.isEmpty() ? "Khách hàng yêu cầu hủy tour" : lyDo);
        donHang.setTienPhatHuy(daThanhToan ? phiPhat : BigDecimal.ZERO);
        if (daThanhToan && soTienHoan.compareTo(BigDecimal.ZERO) > 0) {
            donHang.setNganHangHoanTien(nganHang);
            donHang.setTenChuTaiKhoan(chuTK);
            donHang.setSoTaiKhoanHoanTien(soTK);
            donHang.setDaHoanTien(false);
        } else {
            donHang.setDaHoanTien(true);
        }
        donHangRepository.save(donHang);

        // Hoan tra so cho trong cho lich khoi hanh
        for (ChiTietDonHang ct : dsChiTiet) {
            int tongKhach = laySoAnToan(ct.getSoLuongNguoiLon())
                    + laySoAnToan(ct.getSoLuongTreEm())
                    + laySoAnToan(ct.getSoLuongEmBe());
            if (tongKhach > 0 && ct.getLichKhoiHanh() != null) {
                LichKhoiHanh lichKhoa = lichKhoiHanhRepository
                        .findByIdWithLock(ct.getLichKhoiHanh().getMaLichKhoiHanh())
                        .orElse(ct.getLichKhoiHanh());
                int choMoi = Math.min(laySoAnToan(lichKhoa.getSoChoToiDa()), laySoAnToan(lichKhoa.getSoChoConLai()) + tongKhach);
                lichKhoa.setSoChoConLai(choMoi);
                if (lichKhoa.getTrangThai() == TrangThaiLichKhoiHanh.HET_CHO && choMoi > 0) {
                    lichKhoa.setTrangThai(TrangThaiLichKhoiHanh.DANG_MO_BAN);
                }
                lichKhoiHanhRepository.save(lichKhoa);
            }
        }

        return taoChiTietResponse(donHang);
    }

    @Override
    @Transactional
    public ChiTietDonHangKhachResponse doiLichDonHang(Long maNguoiDung, Long maDonHang, DoiLichDonHangRequest yeuCau) {
        DonHang donHang = timDonCuaKhach(maNguoiDung, maDonHang);

        if (donHang.getTrangThai() == TrangThaiDonHang.DA_HUY) {
            throw new IllegalArgumentException("Không thể đổi lịch cho đơn hàng đã hủy.");
        }

        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        if (dsChiTiet.isEmpty() || dsChiTiet.get(0).getLichKhoiHanh() == null) {
            throw new IllegalArgumentException("Không tìm thấy lịch khởi hành hiện tại của đơn hàng.");
        }

        ChiTietDonHang chiTiet = dsChiTiet.get(0);
        LichKhoiHanh lichCu = lichKhoiHanhRepository
                .findByIdWithLock(chiTiet.getLichKhoiHanh().getMaLichKhoiHanh())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch khởi hành cũ."));

        // Kiem tra thoi han toi thieu 7 ngay truoc ngay khoi hanh
        LocalDate homNay = LocalDate.now();
        long soNgayConLai = ChronoUnit.DAYS.between(homNay, lichCu.getNgayKhoiHanh().toLocalDate());
        if (soNgayConLai < 7) {
            throw new IllegalArgumentException(
                    "Đơn hàng đã quá thời hạn cho phép đổi tour (phải trước ngày khởi hành tối thiểu 7 ngày).");
        }

        if (yeuCau == null || yeuCau.getMaLichKhoiHanhMoi() == null) {
            throw new FieldValidationException(
                    Map.of("maLichKhoiHanhMoi", "Vui lòng chọn ngày khởi hành mới."));
        }

        if (Objects.equals(yeuCau.getMaLichKhoiHanhMoi(), lichCu.getMaLichKhoiHanh())) {
            throw new FieldValidationException(
                    Map.of("maLichKhoiHanhMoi", "Vui lòng chọn ngày khởi hành khác với lịch hiện tại."));
        }

        LichKhoiHanh lichMoi = lichKhoiHanhRepository
                .findByIdWithLock(yeuCau.getMaLichKhoiHanhMoi())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch khởi hành mới."));

        if (!Objects.equals(lichMoi.getTour().getMaTour(), lichCu.getTour().getMaTour())) {
            throw new IllegalArgumentException("Chỉ được đổi sang lịch khởi hành khác của cùng tour này.");
        }

        if (lichMoi.getTrangThai() != TrangThaiLichKhoiHanh.DANG_MO_BAN
                || lichMoi.getNgayKhoiHanh() == null
                || !lichMoi.getNgayKhoiHanh().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Lịch khởi hành mới không còn mở bán.");
        }

        int tongSoKhach = laySoAnToan(chiTiet.getSoLuongNguoiLon())
                + laySoAnToan(chiTiet.getSoLuongTreEm())
                + laySoAnToan(chiTiet.getSoLuongEmBe());

        if (laySoAnToan(lichMoi.getSoChoConLai()) < tongSoKhach) {
            throw new IllegalArgumentException(
                    "Lịch khởi hành được chọn vừa hết chỗ hoặc không đủ chỗ, vui lòng chọn ngày khác.");
        }

        List<HanhKhach> dsHanhKhachCu = hanhKhachRepository.findByChiTietDonHang_MaChiTiet(chiTiet.getMaChiTiet());
        if (yeuCau.getDanhSachHanhKhach() != null && !yeuCau.getDanhSachHanhKhach().isEmpty()) {
            Map<Long, HanhKhach> theoMa = new HashMap<>();
            for (HanhKhach hk : dsHanhKhachCu) {
                theoMa.put(hk.getMaHanhKhach(), hk);
            }

            Map<String, String> loiHanhKhach = new LinkedHashMap<>();
            for (int i = 0; i < yeuCau.getDanhSachHanhKhach().size(); i++) {
                var muc = yeuCau.getDanhSachHanhKhach().get(i);
                HanhKhach hanhKhach = muc.getMaHanhKhach() != null
                        ? theoMa.get(muc.getMaHanhKhach())
                        : (i < dsHanhKhachCu.size() ? dsHanhKhachCu.get(i) : null);
                if (hanhKhach == null) continue;

                String hoTen = muc.getHoTen() != null ? muc.getHoTen().trim() : "";
                if (!MAU_HO_TEN.matcher(hoTen).matches()) {
                    loiHanhKhach.put("p_" + i + "_hoTen", "Họ tên phải có từ 2 đến 100 ký tự chữ.");
                }

                LocalDate ngaySinh = null;
                try {
                    ngaySinh = LocalDate.parse(muc.getNgaySinh());
                    if (!ngaySinh.isBefore(homNay)) {
                        loiHanhKhach.put("p_" + i + "_ngaySinh", "Ngày sinh phải nhỏ hơn ngày hiện tại.");
                    }
                } catch (Exception ex) {
                    loiHanhKhach.put("p_" + i + "_ngaySinh", "Ngày sinh không hợp lệ.");
                }

                String cccd = muc.getCccdHoChieu() != null ? muc.getCccdHoChieu().trim().toUpperCase() : "";
                if (hanhKhach.getLoaiHanhKhach() == LoaiHanhKhach.NGUOI_LON && cccd.isEmpty()) {
                    loiHanhKhach.put("p_" + i + "_cccdHoChieu", "Người lớn bắt buộc nhập CCCD (12 số) hoặc Hộ chiếu.");
                } else if (!cccd.isEmpty() && !MAU_CCCD.matcher(cccd).matches()) {
                    loiHanhKhach.put("p_" + i + "_cccdHoChieu", "CCCD phải gồm 12 chữ số hoặc Hộ chiếu hợp lệ.");
                }

                if (loiHanhKhach.isEmpty()) {
                    hanhKhach.setHoTen(hoTen);
                    if (ngaySinh != null) hanhKhach.setNgaySinh(ngaySinh);
                    if (muc.getGioiTinh() != null && !muc.getGioiTinh().isBlank()) {
                        hanhKhach.setGioiTinh(muc.getGioiTinh().trim());
                    }
                    hanhKhach.setCccdHoChieu(cccd);
                }
            }

            if (!loiHanhKhach.isEmpty()) {
                throw new FieldValidationException(loiHanhKhach);
            }
            hanhKhachRepository.saveAll(dsHanhKhachCu);
        }

        // Hoan tra cho lich cu va tru cho lich moi
        int choLichCuMoi = Math.min(laySoAnToan(lichCu.getSoChoToiDa()), laySoAnToan(lichCu.getSoChoConLai()) + tongSoKhach);
        lichCu.setSoChoConLai(choLichCuMoi);
        if (lichCu.getTrangThai() == TrangThaiLichKhoiHanh.HET_CHO && choLichCuMoi > 0) {
            lichCu.setTrangThai(TrangThaiLichKhoiHanh.DANG_MO_BAN);
        }
        lichKhoiHanhRepository.save(lichCu);

        int choLichMoiCon = laySoAnToan(lichMoi.getSoChoConLai()) - tongSoKhach;
        lichMoi.setSoChoConLai(choLichMoiCon);
        if (choLichMoiCon == 0) {
            lichMoi.setTrangThai(TrangThaiLichKhoiHanh.HET_CHO);
        }
        lichKhoiHanhRepository.save(lichMoi);

        chiTiet.setLichKhoiHanh(lichMoi);
        chiTietDonHangRepository.save(chiTiet);

        if (yeuCau.getGhiChu() != null && !yeuCau.getGhiChu().isBlank()) {
            String ghiChu = yeuCau.getGhiChu().trim();
            if (ghiChu.length() > 500) ghiChu = ghiChu.substring(0, 500);
            donHang.setGhiChu(ghiChu);
            donHangRepository.save(donHang);
        }

        // Luu giao dich phi dich vu doi lich 200.000 VND
        PhuongThucThanhToan phuongThuc = docPhuongThuc(yeuCau.getPhuongThucThanhToan());
        ThanhToan phiDoi = new ThanhToan();
        phiDoi.setDonHang(donHang);
        phiDoi.setPhuongThuc(phuongThuc);
        phiDoi.setMaGiaoDich("DOILICH_" + donHang.getMaDonHang() + "_" + System.currentTimeMillis());
        phiDoi.setSoTien(PHI_DOI_LICH);
        phiDoi.setTrangThai(TrangThaiThanhToan.DA_THANH_TOAN);
        phiDoi.setThoiGian(LocalDateTime.now());
        thanhToanRepository.save(phiDoi);

        return taoChiTietResponse(donHang);
    }

    private DonHang timDonCuaKhach(Long maNguoiDung, Long maDonHang) {
        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn đặt tour #" + maDonHang));
        if (donHang.getNguoiDung() == null || !Objects.equals(donHang.getNguoiDung().getMaNguoiDung(), maNguoiDung)) {
            throw new IllegalArgumentException("Bạn không có quyền truy cập đơn hàng này.");
        }
        return donHang;
    }

    private ChiTietDonHangKhachResponse taoChiTietResponse(DonHang donHang) {
        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        ChiTietDonHang chiTietDau = dsChiTiet.isEmpty() ? null : dsChiTiet.get(0);
        LichKhoiHanh lichKhoiHanh = chiTietDau != null ? chiTietDau.getLichKhoiHanh() : null;
        Tour tour = lichKhoiHanh != null ? lichKhoiHanh.getTour() : null;
        NguoiDung nguoiDung = donHang.getNguoiDung();

        int slNL = chiTietDau != null ? laySoAnToan(chiTietDau.getSoLuongNguoiLon()) : 0;
        int slTE = chiTietDau != null ? laySoAnToan(chiTietDau.getSoLuongTreEm()) : 0;
        int slEB = chiTietDau != null ? laySoAnToan(chiTietDau.getSoLuongEmBe()) : 0;
        int tongSoKhach = slNL + slTE + slEB;

        List<ChiTietDonHangKhachResponse.ThongTinHanhKhach> dsHanhKhach = new ArrayList<>();
        if (chiTietDau != null) {
            for (HanhKhach hk : hanhKhachRepository.findByChiTietDonHang_MaChiTiet(chiTietDau.getMaChiTiet())) {
                dsHanhKhach.add(ChiTietDonHangKhachResponse.ThongTinHanhKhach.builder()
                        .maHanhKhach(hk.getMaHanhKhach())
                        .hoTen(hk.getHoTen())
                        .loaiHanhKhach(hk.getLoaiHanhKhach() != null ? hk.getLoaiHanhKhach().name() : "NGUOI_LON")
                        .ngaySinh(hk.getNgaySinh() != null ? hk.getNgaySinh().toString() : "")
                        .gioiTinh(hk.getGioiTinh())
                        .cccdHoChieu(hk.getCccdHoChieu() != null ? hk.getCccdHoChieu() : "")
                        .build());
            }
        }

        List<ChiTietDonHangKhachResponse.ThongTinThanhToan> dsThanhToan = new ArrayList<>();
        for (ThanhToan tt : thanhToanRepository.findAllByDonHang_MaDonHang(donHang.getMaDonHang())) {
            dsThanhToan.add(ChiTietDonHangKhachResponse.ThongTinThanhToan.builder()
                    .maThanhToan(tt.getMaThanhToan())
                    .maGiaoDich(tt.getMaGiaoDich())
                    .phuongThuc(tt.getPhuongThuc() != null ? tt.getPhuongThuc().name() : "")
                    .soTien(tt.getSoTien())
                    .trangThai(tt.getTrangThai() != null ? tt.getTrangThai().name() : "")
                    .thoiGian(tt.getThoiGian())
                    .build());
        }

        LocalDate homNay = LocalDate.now();
        LocalDate ngayDi = lichKhoiHanh != null && lichKhoiHanh.getNgayKhoiHanh() != null
                ? lichKhoiHanh.getNgayKhoiHanh().toLocalDate()
                : null;
        long soNgayConLai = ngayDi != null ? ChronoUnit.DAYS.between(homNay, ngayDi) : -1;
        boolean chuaHuy = donHang.getTrangThai() != TrangThaiDonHang.DA_HUY;
        boolean coTheHuy = chuaHuy && ngayDi != null && soNgayConLai > 0;
        boolean coTheDoiLich = chuaHuy && ngayDi != null && soNgayConLai >= 7;

        BigDecimal thanhTien = layTienAnToan(donHang.getThanhTien());
        BigDecimal phiHuyDuKien = (coTheHuy && donHang.getTrangThai() == TrangThaiDonHang.DA_XAC_NHAN)
                ? tinhPhiPhatDuKien(thanhTien, ngayDi, homNay)
                : BigDecimal.ZERO;
        BigDecimal soTienHoanDuKien = (coTheHuy && donHang.getTrangThai() == TrangThaiDonHang.DA_XAC_NHAN)
                ? thanhTien.subtract(phiHuyDuKien).max(BigDecimal.ZERO)
                : BigDecimal.ZERO;

        BigDecimal tienPhat = donHang.getTienPhatHuy() != null ? donHang.getTienPhatHuy() : BigDecimal.ZERO;
        BigDecimal soTienHoan = donHang.getTrangThai() == TrangThaiDonHang.DA_HUY
                ? thanhTien.subtract(tienPhat).max(BigDecimal.ZERO)
                : BigDecimal.ZERO;

        List<ChiTietDonHangKhachResponse.LichThayThe> dsLichThayThe = new ArrayList<>();
        if (coTheDoiLich && tour != null) {
            LocalDateTime hienTai = LocalDateTime.now();
            for (LichKhoiHanh lichKhac : lichKhoiHanhRepository.findByMaTourVaDangMoBan(tour.getMaTour())) {
                if (Objects.equals(lichKhac.getMaLichKhoiHanh(), lichKhoiHanh.getMaLichKhoiHanh())) continue;
                if (lichKhac.getNgayKhoiHanh() == null || !lichKhac.getNgayKhoiHanh().isAfter(hienTai)) continue;
                if (laySoAnToan(lichKhac.getSoChoConLai()) < tongSoKhach) continue;
                dsLichThayThe.add(ChiTietDonHangKhachResponse.LichThayThe.builder()
                        .maLichKhoiHanh(lichKhac.getMaLichKhoiHanh())
                        .ngayKhoiHanh(lichKhac.getNgayKhoiHanh())
                        .ngayKetThuc(lichKhac.getNgayKetThuc())
                        .soChoConLai(lichKhac.getSoChoConLai())
                        .tenKhachSan(lichKhac.getKhachSan() != null ? lichKhac.getKhachSan().getTenKhachSan() : "")
                        .build());
            }
            dsLichThayThe.sort(Comparator.comparing(ChiTietDonHangKhachResponse.LichThayThe::getNgayKhoiHanh));
        }

        return ChiTietDonHangKhachResponse.builder()
                .maDonHang(donHang.getMaDonHang())
                .ngayDat(donHang.getNgayDat())
                .tongTien(donHang.getTongTien())
                .tienGiam(donHang.getTienGiam())
                .thanhTien(donHang.getThanhTien())
                .trangThai(donHang.getTrangThai().name())
                .tenTrangThai(dinhDangTrangThai(donHang.getTrangThai()))
                .ghiChu(donHang.getGhiChu())
                .hoTenKhach(nguoiDung != null ? nguoiDung.getHoTen() : "")
                .emailKhach(nguoiDung != null ? nguoiDung.getEmail() : "")
                .soDienThoaiKhach(nguoiDung != null ? nguoiDung.getSoDienThoai() : "")
                .maTour(tour != null ? tour.getMaTour() : null)
                .tenTour(tour != null ? tour.getTenTour() : "Tour du lịch")
                .diemDen(tour != null ? tour.getDiemDen() : "")
                .hinhAnhTour(tour != null ? tour.getHinhAnhChinh() : null)
                .maLichKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getMaLichKhoiHanh() : null)
                .ngayKhoiHanh(lichKhoiHanh != null ? lichKhoiHanh.getNgayKhoiHanh() : null)
                .ngayKetThuc(lichKhoiHanh != null ? lichKhoiHanh.getNgayKetThuc() : null)
                .tenKhachSan(lichKhoiHanh != null && lichKhoiHanh.getKhachSan() != null
                        ? lichKhoiHanh.getKhachSan().getTenKhachSan()
                        : "")
                .soLuongNguoiLon(slNL)
                .soLuongTreEm(slTE)
                .soLuongEmBe(slEB)
                .tongSoKhach(tongSoKhach)
                .tenKhuyenMai(donHang.getKhuyenMai() != null ? donHang.getKhuyenMai().getTenChuongTrinh() : null)
                .ngayHuy(donHang.getNgayHuy())
                .lyDoHuy(donHang.getLyDoHuy())
                .tienPhatHuy(tienPhat)
                .soTienHoan(soTienHoan)
                .nganHangHoanTien(donHang.getNganHangHoanTien())
                .tenChuTaiKhoan(donHang.getTenChuTaiKhoan())
                .soTaiKhoanHoanTien(donHang.getSoTaiKhoanHoanTien())
                .daHoanTien(Boolean.TRUE.equals(donHang.getDaHoanTien()))
                .coTheHuy(coTheHuy)
                .coTheDoiLich(coTheDoiLich)
                .phiHuyDuKien(phiHuyDuKien)
                .soTienHoanDuKien(soTienHoanDuKien)
                .phiDoiLich(PHI_DOI_LICH)
                .danhSachHanhKhach(dsHanhKhach)
                .danhSachThanhToan(dsThanhToan)
                .lichKhoiHanhThayThe(dsLichThayThe)
                .build();
    }

    private BigDecimal tinhPhiPhatDuKien(BigDecimal thanhTien, LocalDate ngayKhoiHanh, LocalDate homNay) {
        long soNgay = ChronoUnit.DAYS.between(homNay, ngayKhoiHanh);
        if (soNgay >= 30) return BigDecimal.ZERO;
        if (soNgay >= 15) return thanhTien.multiply(new BigDecimal("0.5")).setScale(0, RoundingMode.HALF_UP);
        return thanhTien;
    }

    private String dinhDangTrangThai(TrangThaiDonHang trangThai) {
        if (trangThai == null) return "";
        return switch (trangThai) {
            case DA_XAC_NHAN -> "Đã xác nhận";
            case DA_HUY -> "Đã hủy";
            case CHO_XU_LY -> "Chờ thanh toán";
            default -> trangThai.name();
        };
    }

    private TrangThaiDonHang docTrangThai(String chuoi) {
        if (chuoi == null || chuoi.isBlank() || "ALL".equalsIgnoreCase(chuoi)) return null;
        try {
            return TrangThaiDonHang.valueOf(chuoi.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private PhuongThucThanhToan docPhuongThuc(String chuoi) {
        if (chuoi == null || chuoi.isBlank()) return PhuongThucThanhToan.CHUYEN_KHOAN;
        try {
            return PhuongThucThanhToan.valueOf(chuoi.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return PhuongThucThanhToan.CHUYEN_KHOAN;
        }
    }

    private int laySoAnToan(Integer giaTri) {
        return giaTri != null ? giaTri : 0;
    }

    private BigDecimal layTienAnToan(BigDecimal giaTri) {
        return giaTri != null ? giaTri : BigDecimal.ZERO;
    }
}
