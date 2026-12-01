package iuh.fit.backend.repository;

import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.entity.TrangThaiTour;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TourRepository extends JpaRepository<Tour, Long> {

    @Query(value = "SELECT DISTINCT t FROM Tour t " +
            "LEFT JOIN FETCH t.loaiTour lt " +
            "LEFT JOIN t.lichKhoiHanhs l " +
            "WHERE t.trangThai = 'HOAT_DONG' " +
            "AND (:tenTim IS NULL OR (LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :tenTim, '%')) OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :tenTim, '%')))) " +
            "AND (:maLoaiTim IS NULL OR t.loaiTour.maLoaiTour = :maLoaiTim) " +
            "AND (:phongCach IS NULL OR t.phongCach = :phongCach) " +
            "AND (:giaMin IS NULL OR t.giaNguoiLon >= :giaMin) " +
            "AND (:giaMax IS NULL OR t.giaNguoiLon <= :giaMax) " +
            "AND (:ngayKH IS NULL OR CAST(l.ngayKhoiHanh AS date) >= :ngayKH) " +
            "AND (:ngayKT IS NULL OR CAST(l.ngayKhoiHanh AS date) <= :ngayKT)",

            countQuery = "SELECT COUNT(DISTINCT t) FROM Tour t " +
                    "LEFT JOIN t.loaiTour lt " +
                    "LEFT JOIN t.lichKhoiHanhs l " +
                    "WHERE t.trangThai = 'HOAT_DONG' " +
                    "AND (:tenTim IS NULL OR (LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :tenTim, '%')) OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :tenTim, '%')))) " +
                    "AND (:maLoaiTim IS NULL OR t.loaiTour.maLoaiTour = :maLoaiTim) " +
                    "AND (:phongCach IS NULL OR t.phongCach = :phongCach) " +
                    "AND (:giaMin IS NULL OR t.giaNguoiLon >= :giaMin) " +
                    "AND (:giaMax IS NULL OR t.giaNguoiLon <= :giaMax) " +
                    "AND (:ngayKH IS NULL OR CAST(l.ngayKhoiHanh AS date) >= :ngayKH) " +
                    "AND (:ngayKT IS NULL OR CAST(l.ngayKhoiHanh AS date) <= :ngayKT)")
    Page<Tour> getTours(@Param("tenTim") String tenTim,
                        @Param("maLoaiTim") Long maLoaiTim,
                        @Param("phongCach") String phongCach,
                        @Param("giaMin") BigDecimal giaMin,
                        @Param("giaMax") BigDecimal giaMax,
                        @Param("ngayKH") LocalDate ngayKH,
                        @Param("ngayKT") LocalDate ngayKT,
                        Pageable pageable);

    Optional<Tour> findFirstByHinhAnhChinhIsNotNullOrderByMaTourDesc();

    @Query("SELECT new iuh.fit.backend.dto.response.TourDTO(t.maTour, t.tenTour, t.diemDen, t.giaNguoiLon, t.hinhAnhChinh, t.loaiTour.tenLoai) " +
            "FROM Tour t WHERE t.trangThai = :trangThai ORDER BY t.maTour DESC")
    List<TourDTO> findFeaturedTours(@Param("trangThai") TrangThaiTour trangThai, Pageable pageable);



//    admin
    @Query(value = "SELECT t FROM Tour t LEFT JOIN FETCH t.loaiTour lt " +
            "WHERE (:tenTim IS NULL OR LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :tenTim, '%')) " +
            "       OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :tenTim, '%'))) " +
            "AND (:maLoaiTim IS NULL OR lt.maLoaiTour = :maLoaiTim) " +
            "AND (:trangThai IS NULL OR t.trangThai = :trangThai)",
            countQuery = "SELECT COUNT(t) FROM Tour t LEFT JOIN t.loaiTour lt " +
                    "WHERE (:tenTim IS NULL OR LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :tenTim, '%')) " +
                    "       OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :tenTim, '%'))) " +
                    "AND (:maLoaiTim IS NULL OR lt.maLoaiTour = :maLoaiTim) " +
                    "AND (:trangThai IS NULL OR t.trangThai = :trangThai)")
    Page<Tour> getAdminTours(
            @Param("tenTim") String tenTim,
            @Param("maLoaiTim") Long maLoaiTim,
            @Param("trangThai") TrangThaiTour trangThai,
            Pageable pageable
    );

    long countByTrangThai(TrangThaiTour trangThai);

    // Thêm vào TourRepository
    @Query("SELECT new iuh.fit.backend.dto.response.TourDTO(t.maTour, t.tenTour, t.diemDen, t.giaNguoiLon, t.hinhAnhChinh, t.loaiTour.tenLoai) " +
            "FROM Tour t WHERE t.trangThai = 'HOAT_DONG' AND " +
            "(LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(t.moTa) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(t.loaiTour.tenLoai) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY RAND()")
    List<TourDTO> searchByAiKeywords(@Param("keyword") String keyword, Pageable pageable);


    @Query("""
    SELECT DISTINCT t FROM Tour t
    LEFT JOIN t.loaiTour lt
    WHERE LOWER(t.tenTour) LIKE LOWER(CONCAT('%', :kw, '%'))
       OR LOWER(t.diemDen) LIKE LOWER(CONCAT('%', :kw, '%'))
       OR (lt IS NOT NULL AND LOWER(lt.tenLoai) LIKE LOWER(CONCAT('%', :kw, '%')))
    """)
    List<Tour> searchForHeader(@Param("kw") String kw, Pageable pageable);
}