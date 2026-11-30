package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminLichTrinhRequest;
import iuh.fit.backend.dto.response.admin.AdminLichTrinhResponse;
import iuh.fit.backend.entity.LichTrinhTour;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.LichTrinhTourRepository;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.LichTrinhService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LichTrinhServiceImpl implements LichTrinhService {

    private final LichTrinhTourRepository lichTrinhTourRepository;
    private final TourRepository tourRepository;

    @Override
    @Transactional(readOnly = true)
    public List<AdminLichTrinhResponse> getByMaTour(Long maTour) {
        if (!tourRepository.existsById(maTour)) {
            throw new NotFoundException("Không tìm thấy tour có mã: " + maTour);
        }
        return lichTrinhTourRepository.findByTour_MaTourOrderByNgayThuAsc(maTour)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public AdminLichTrinhResponse create(Long maTour, AdminLichTrinhRequest req) {
        Tour tour = tourRepository.findById(maTour)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tour có mã: " + maTour));

        LichTrinhTour lt = new LichTrinhTour();
        lt.setTour(tour);
        lt.setNgayThu(req.getNgayThu());
        lt.setTieuDe(req.getTieuDe().trim());
        lt.setNoiDung(req.getNoiDung().trim());

        return toResponse(lichTrinhTourRepository.save(lt));
    }

    @Override
    @Transactional
    public AdminLichTrinhResponse update(Long maLichTrinh, AdminLichTrinhRequest req) {
        LichTrinhTour lt = lichTrinhTourRepository.findById(maLichTrinh)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch trình có mã: " + maLichTrinh));

        lt.setNgayThu(req.getNgayThu());
        lt.setTieuDe(req.getTieuDe().trim());
        lt.setNoiDung(req.getNoiDung().trim());

        return toResponse(lichTrinhTourRepository.save(lt));
    }

    @Override
    @Transactional
    public void delete(Long maLichTrinh) {
        if (!lichTrinhTourRepository.existsById(maLichTrinh)) {
            throw new NotFoundException("Không tìm thấy lịch trình có mã: " + maLichTrinh);
        }
        lichTrinhTourRepository.deleteById(maLichTrinh);
    }

    private AdminLichTrinhResponse toResponse(LichTrinhTour lt) {
        return AdminLichTrinhResponse.builder()
                .maLichTrinh(lt.getMaLichTrinh())
                .maTour(lt.getTour().getMaTour())
                .ngayThu(lt.getNgayThu())
                .tieuDe(lt.getTieuDe())
                .noiDung(lt.getNoiDung())
                .build();
    }
}
