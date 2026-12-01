package iuh.fit.backend.repository;

import iuh.fit.backend.entity.DonHang;
import iuh.fit.backend.entity.TrangThaiDonHang;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface DonHangRepository extends JpaRepository<DonHang, Long> {
    List<DonHang> findByNguoiDung_MaNguoiDungOrderByNgayDatDesc(Long maNguoiDung);
    List<DonHang> findByTrangThaiAndNgayDatBefore(TrangThaiDonHang trangThai, LocalDateTime cutoff);
    int countByNguoiDung_MaNguoiDungAndTrangThai(Long maNguoiDung, TrangThaiDonHang trangThai);
    boolean existsByNguoiDung_MaNguoiDung(Long maNguoiDung);
    long countByNguoiDung_MaNguoiDung(Long maNguoiDung);
    boolean existsByKhuyenMai_MaKhuyenMai(Long maKhuyenMai);
    long countByKhuyenMai_MaKhuyenMai(Long maKhuyenMai);

    @Query("""
            SELECT DISTINCT d FROM DonHang d
            LEFT JOIN d.nguoiDung u
            LEFT JOIN d.chiTietDonHangs ct
            LEFT JOIN ct.lichKhoiHanh lkh
            LEFT JOIN lkh.tour t
            WHERE (:tuKhoa IS NULL OR :tuKhoa = ''
                   OR CAST(d.maDonHang AS string) LIKE CONCAT('%', :tuKhoa, '%')
                   OR LOWER(u.hoTen) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
                   OR LOWER(u.soDienThoai) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
                   OR LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :tuKhoa, '%')))
              AND (:trangThai IS NULL OR d.trangThai = :trangThai)
              AND (:daHoanTien IS NULL OR (
                   (:daHoanTien = true AND d.daHoanTien = true)
                   OR (:daHoanTien = false AND d.trangThai = iuh.fit.backend.entity.TrangThaiDonHang.DA_HUY
                       AND COALESCE(d.daHoanTien, false) = false
                       AND (d.thanhTien - COALESCE(d.tienPhatHuy, 0)) > 0)
              ))
            """)
    Page<DonHang> searchAdminOrders(
            @Param("tuKhoa") String tuKhoa,
            @Param("trangThai") TrangThaiDonHang trangThai,
            @Param("daHoanTien") Boolean daHoanTien,
            Pageable pageable
    );
}
