package iuh.fit.backend.repository;

import iuh.fit.backend.entity.ChiTietDonHang;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChiTietDonHangRepository extends JpaRepository<ChiTietDonHang, Long> {
    List<ChiTietDonHang> findByDonHang_MaDonHang(Long maDonHang);
}
