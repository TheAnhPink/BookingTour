package iuh.fit.backend.repository;

import iuh.fit.backend.dto.response.DanhGiaDTO;
import iuh.fit.backend.entity.DanhGia;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DanhGiaRepository extends JpaRepository<DanhGia, Long> {

    @Query("SELECT new iuh.fit.backend.dto.response.DanhGiaDTO(d.maDanhGia, n.hoTen, t.tenTour, d.soSao, d.binhLuan, d.ngayTao) " +
            "FROM DanhGia d JOIN d.nguoiDung n JOIN d.tour t ORDER BY d.ngayTao DESC")
    List<DanhGiaDTO> findLatestReviews(Pageable pageable);
}
