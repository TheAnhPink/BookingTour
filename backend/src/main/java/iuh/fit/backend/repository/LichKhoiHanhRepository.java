package iuh.fit.backend.repository;

import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.entity.TrangThaiLichKhoiHanh;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface LichKhoiHanhRepository extends JpaRepository<LichKhoiHanh, Long> {
    // join fetch la join va gắn khách sạn vào lịch khởi hành luôn
    @Query("select l from LichKhoiHanh l join fetch l.khachSan " +
            "where l.tour.maTour= :maTourTim and l.trangThai= 'DANG_MO_BAN'")
    public List<LichKhoiHanh> findByMaTourVaDangMoBan(@Param("maTourTim") Long maTourTim);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM LichKhoiHanh l WHERE l.maLichKhoiHanh = :maLichKH")
    Optional<LichKhoiHanh> findByIdWithLock(@Param("maLichKH") Long maLichKH);

    @Query("SELECT l FROM LichKhoiHanh l JOIN FETCH l.khachSan " +
            "WHERE l.tour.maTour = :maTour ORDER BY l.ngayKhoiHanh DESC")
    List<LichKhoiHanh> findAllByMaTourForAdmin(@Param("maTour") Long maTour);

    List<LichKhoiHanh> findByTrangThaiIn(Collection<TrangThaiLichKhoiHanh> danhSachTrangThai);

    long countByNgayKhoiHanhAfter(java.time.LocalDateTime now);
}
