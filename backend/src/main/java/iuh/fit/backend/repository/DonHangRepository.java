package iuh.fit.backend.repository;

import iuh.fit.backend.entity.DonHang;
import iuh.fit.backend.entity.TrangThaiDonHang;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonHangRepository extends JpaRepository<DonHang, Long> {
    int countByNguoiDung_MaNguoiDungAndTrangThai(Long maNguoiDung, TrangThaiDonHang trangThai);
}
