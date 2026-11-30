package iuh.fit.backend.repository;

import iuh.fit.backend.entity.HanhKhach;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HanhKhachRepository extends JpaRepository<HanhKhach, Long> {
    List<HanhKhach> findByChiTietDonHang_MaChiTiet(Long maChiTiet);
}
