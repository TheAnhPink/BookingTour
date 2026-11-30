package iuh.fit.backend.repository;

import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.entity.VaiTro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface NguoiDungRepository extends JpaRepository<NguoiDung, Long> {
    Optional<NguoiDung> findByEmail(String email);
    Optional<NguoiDung> findBySoDienThoai(String soDienThoai);
    boolean existsByEmail(String email);
    boolean existsBySoDienThoai(String soDienThoai);
    boolean existsBySoDienThoaiAndMaNguoiDungNot(String soDienThoai, Long maNguoiDung);

    @Query("SELECT nd FROM NguoiDung nd " +
            "WHERE (:tuKhoa IS NULL OR LOWER(nd.hoTen) LIKE LOWER(CONCAT('%', :tuKhoa, '%')) " +
            "       OR LOWER(nd.email) LIKE LOWER(CONCAT('%', :tuKhoa, '%')) " +
            "       OR LOWER(nd.soDienThoai) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))) " +
            "AND (:vaiTro IS NULL OR nd.vaiTro = :vaiTro) " +
            "AND (:trangThai IS NULL OR nd.trangThai = :trangThai)")
    Page<NguoiDung> searchAdminUsers(
            @Param("tuKhoa") String tuKhoa,
            @Param("vaiTro") VaiTro vaiTro,
            @Param("trangThai") Boolean trangThai,
            Pageable pageable
    );

    long countByVaiTro(VaiTro vaiTro);

    long countByVaiTroAndNgayTaoGreaterThanEqual(VaiTro vaiTro, java.time.LocalDate tuNgay);
}
