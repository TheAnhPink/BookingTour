package iuh.fit.backend.repository;

import iuh.fit.backend.entity.ThanhToan;
import iuh.fit.backend.entity.TrangThaiThanhToan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ThanhToanRepository extends JpaRepository<ThanhToan, Long> {
    // Tìm bản ghi thanh toán theo mã đơn hàng (dùng cho QR, VNPay, polling trạng thái)
    Optional<ThanhToan> findByDonHang_MaDonHang(Long maDonHang);

    // Lấy toàn bộ lịch sử thanh toán của một đơn hàng (nếu có nhiều lần thử lại)
    List<ThanhToan> findAllByDonHang_MaDonHang(Long maDonHang);

    // Tìm giao dịch mới nhất theo mã đơn hàng (an toàn nếu đơn hàng có nhiều bản ghi ThanhToan)
    Optional<ThanhToan> findTopByDonHang_MaDonHangOrderByThoiGianDesc(Long maDonHang);

    // Lọc các giao dịch theo trạng thái (ví dụ: DANG_CHO, THANH_CONG)
    List<ThanhToan> findByTrangThai(TrangThaiThanhToan trangThai);
}