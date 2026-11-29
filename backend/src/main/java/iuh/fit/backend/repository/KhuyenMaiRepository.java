package iuh.fit.backend.repository;

import iuh.fit.backend.entity.KhuyenMai;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface KhuyenMaiRepository extends JpaRepository<KhuyenMai, Long> {
    List<KhuyenMai> findByTrangThaiTrueAndNgayKetThucAfter(LocalDateTime now);
}
