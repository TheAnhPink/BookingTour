package iuh.fit.backend.service.tudong;

import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.entity.TrangThaiLichKhoiHanh;
import iuh.fit.backend.repository.LichKhoiHanhRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Tu dong cap nhat trang thai lich khoi hanh theo thoi gian thuc:
 * - Den ngayKhoiHanh (va chua den ngayKetThuc): DANG_MO_BAN / HET_CHO -> DANG_DIEN_RA
 * - Den hoac qua ngayKetThuc: DANG_MO_BAN / HET_CHO / DANG_DIEN_RA -> HOAN_THANH
 * Bo qua cac lich da HOAN_THANH hoac DA_HUY.
 */
@Service
@RequiredArgsConstructor
public class TuDongCapNhatTrangThaiLichService {

    private static final List<TrangThaiLichKhoiHanh> TRANG_THAI_CAN_KIEM_TRA = List.of(
            TrangThaiLichKhoiHanh.DANG_MO_BAN,
            TrangThaiLichKhoiHanh.HET_CHO,
            TrangThaiLichKhoiHanh.DANG_DIEN_RA
    );

    private final LichKhoiHanhRepository lichKhoiHanhRepository;

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void capNhatTrangThaiLichTheoThoiGian() {
        LocalDateTime hienTai = LocalDateTime.now();
        List<LichKhoiHanh> dsLich = lichKhoiHanhRepository.findByTrangThaiIn(TRANG_THAI_CAN_KIEM_TRA);
        List<LichKhoiHanh> dsCanLuu = new ArrayList<>();

        for (LichKhoiHanh lich : dsLich) {
            LocalDateTime ngayBatDau = lich.getNgayKhoiHanh();
            LocalDateTime ngayKetThuc = lich.getNgayKetThuc();

            if (ngayKetThuc != null && !hienTai.isBefore(ngayKetThuc)) {
                if (lich.getTrangThai() != TrangThaiLichKhoiHanh.HOAN_THANH) {
                    lich.setTrangThai(TrangThaiLichKhoiHanh.HOAN_THANH);
                    dsCanLuu.add(lich);
                }
            } else if (ngayBatDau != null && !hienTai.isBefore(ngayBatDau)) {
                if (lich.getTrangThai() == TrangThaiLichKhoiHanh.DANG_MO_BAN
                        || lich.getTrangThai() == TrangThaiLichKhoiHanh.HET_CHO) {
                    lich.setTrangThai(TrangThaiLichKhoiHanh.DANG_DIEN_RA);
                    dsCanLuu.add(lich);
                }
            }
        }

        if (!dsCanLuu.isEmpty()) {
            lichKhoiHanhRepository.saveAll(dsCanLuu);
        }
    }
}
