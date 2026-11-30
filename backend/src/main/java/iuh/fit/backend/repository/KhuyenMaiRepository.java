package iuh.fit.backend.repository;

import iuh.fit.backend.entity.KhuyenMai;
import iuh.fit.backend.entity.LoaiGiamGia;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface KhuyenMaiRepository extends JpaRepository<KhuyenMai, Long> {
    List<KhuyenMai> findByTrangThaiTrueAndNgayKetThucAfter(LocalDateTime now);

    @Query("""
            SELECT k FROM KhuyenMai k
            WHERE (:tuKhoa IS NULL OR :tuKhoa = ''
                   OR CAST(k.maKhuyenMai AS string) LIKE CONCAT('%', :tuKhoa, '%')
                   OR LOWER(k.tenChuongTrinh) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
                   OR LOWER(COALESCE(k.moTa, '')) LIKE LOWER(CONCAT('%', :tuKhoa, '%')))
              AND (:loaiGiamGia IS NULL OR k.loaiGiamGia = :loaiGiamGia)
              AND (:trangThai IS NULL OR k.trangThai = :trangThai)
            """)
    Page<KhuyenMai> searchAdminPromotions(
            @Param("tuKhoa") String tuKhoa,
            @Param("loaiGiamGia") LoaiGiamGia loaiGiamGia,
            @Param("trangThai") Boolean trangThai,
            Pageable pageable
    );
}
