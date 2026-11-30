package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminTourRequest;
import iuh.fit.backend.dto.response.ChiTietTourDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.dto.response.admin.AdminTourRespone;
import iuh.fit.backend.entity.Tour;
import org.springframework.data.domain.Page;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface TourService {
    // Thêm String phongCach vào đây
    Page<TourDTO> getTours(String tenTim, Long maLoaiTim, String phongCach, BigDecimal giaMin,
                           BigDecimal giaMax, LocalDate ngayKH, LocalDate ngayKT,
                           int trang, int size);

    ChiTietTourDTO getChiTietTour(Long maTour);
    Tour save(Tour t);
    boolean delete(Long maTour);


    Page<AdminTourRespone> getAdminTours(String tenTim, Long maLoaiTim, String trangThai, int trang, int size);
    AdminTourRespone getAdminTourById(Long maTour);
    AdminTourRespone saveAdminTour(AdminTourRequest req, Long maTour);

    List<TourDTO> getToursByAiFeeling(String userInput);
}