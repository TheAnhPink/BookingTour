package iuh.fit.backend.repository;

import iuh.fit.backend.entity.LoaiTour;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LoaiTourRepository extends JpaRepository<LoaiTour, Long> {
    @Query("""
    SELECT lt FROM LoaiTour lt
    WHERE LOWER(lt.tenLoai) LIKE LOWER(CONCAT('%', :kw, '%'))
       OR (lt.moTa IS NOT NULL AND LOWER(lt.moTa) LIKE LOWER(CONCAT('%', :kw, '%')))
    """)
    List<LoaiTour> searchForHeader(@Param("kw") String kw, Pageable pageable);
}
