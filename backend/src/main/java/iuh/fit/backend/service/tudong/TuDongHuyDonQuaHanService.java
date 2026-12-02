package iuh.fit.backend.service.tudong;

import iuh.fit.backend.entity.*;
import iuh.fit.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Tu dong huy cac don hang cho thanh toan qua 15 phut,
 * hoan tra so cho trong cho lich khoi hanh va luot dung khuyen mai.
 */
@Service
@RequiredArgsConstructor
public class TuDongHuyDonQuaHanService {

    public static final long SO_PHUT_CHO_THANH_TOAN = 15L;

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void huyCacDonQuaHanThanhToan() {
        LocalDateTime mocThoiGian = LocalDateTime.now().minusMinutes(SO_PHUT_CHO_THANH_TOAN);
        List<DonHang> dsQuaHan = donHangRepository
                .findByTrangThaiAndNgayDatBefore(TrangThaiDonHang.CHO_XU_LY, mocThoiGian);

        for (DonHang donHang : dsQuaHan) {
            thucHienHuyQuaHan(donHang);
        }
    }

    @Transactional
    public boolean huyDonNeuQuaHan(DonHang donHang) {
        if (donHang == null || donHang.getTrangThai() != TrangThaiDonHang.CHO_XU_LY) {
            return false;
        }
        LocalDateTime ngayDat = donHang.getNgayDat();
        if (ngayDat == null) return false;

        LocalDateTime hanChot = ngayDat.plusMinutes(SO_PHUT_CHO_THANH_TOAN);
        if (!LocalDateTime.now().isBefore(hanChot)) {
            thucHienHuyQuaHan(donHang);
            return true;
        }
        return false;
    }

    private void thucHienHuyQuaHan(DonHang donHang) {
        if (donHang.getTrangThai() != TrangThaiDonHang.CHO_XU_LY) return;

        donHang.setTrangThai(TrangThaiDonHang.DA_HUY);
        donHang.setNgayHuy(LocalDateTime.now());
        donHang.setLyDoHuy("Tự động hủy do quá thời hạn thanh toán 15 phút");
        donHang.setTienPhatHuy(BigDecimal.ZERO);
        donHang.setDaHoanTien(true);
        donHangRepository.save(donHang);

        List<ThanhToan> dsThanhToan = thanhToanRepository.findAllByDonHang_MaDonHang(donHang.getMaDonHang());
        for (ThanhToan tt : dsThanhToan) {
            if (tt.getTrangThai() == TrangThaiThanhToan.DANG_CHO) {
                tt.setTrangThai(TrangThaiThanhToan.DA_HUY);
            }
        }
        thanhToanRepository.saveAll(dsThanhToan);

        List<ChiTietDonHang> dsChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(donHang.getMaDonHang());
        for (ChiTietDonHang ct : dsChiTiet) {
            int tongKhach = (ct.getSoLuongNguoiLon() != null ? ct.getSoLuongNguoiLon() : 0)
                    + (ct.getSoLuongTreEm() != null ? ct.getSoLuongTreEm() : 0)
                    + (ct.getSoLuongEmBe() != null ? ct.getSoLuongEmBe() : 0);
            if (tongKhach > 0 && ct.getLichKhoiHanh() != null) {
                LichKhoiHanh lkh = lichKhoiHanhRepository
                        .findByIdWithLock(ct.getLichKhoiHanh().getMaLichKhoiHanh())
                        .orElse(ct.getLichKhoiHanh());
                int toiDa = lkh.getSoChoToiDa() != null ? lkh.getSoChoToiDa() : 0;
                int hienTai = lkh.getSoChoConLai() != null ? lkh.getSoChoConLai() : 0;
                int hoanTra = Math.min(toiDa, hienTai + tongKhach);
                lkh.setSoChoConLai(hoanTra);
                if (lkh.getTrangThai() == TrangThaiLichKhoiHanh.HET_CHO && hoanTra > 0) {
                    lkh.setTrangThai(TrangThaiLichKhoiHanh.DANG_MO_BAN);
                }
                lichKhoiHanhRepository.save(lkh);
            }
        }

        if (donHang.getKhuyenMai() != null) {
            KhuyenMai km = donHang.getKhuyenMai();
            int daDung = km.getSoLuongDaDung() != null ? km.getSoLuongDaDung() : 0;
            if (daDung > 0) {
                km.setSoLuongDaDung(daDung - 1);
                khuyenMaiRepository.save(km);
            }
        }
    }
}
