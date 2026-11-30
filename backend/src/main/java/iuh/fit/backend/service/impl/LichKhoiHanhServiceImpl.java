package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminLichKhoiHanhRequest;
import iuh.fit.backend.dto.response.LichKhoiHanhDTO;
import iuh.fit.backend.dto.response.admin.AdminLichKhoiHanhResponse;
import iuh.fit.backend.entity.KhachSan;
import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.entity.TrangThaiLichKhoiHanh;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.KhachSanRepository;
import iuh.fit.backend.repository.LichKhoiHanhRepository;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.LichKhoiHanhService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LichKhoiHanhServiceImpl implements LichKhoiHanhService {
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final TourRepository tourRepository;
    private final KhachSanRepository khachSanRepository;

    public LichKhoiHanhServiceImpl(
            LichKhoiHanhRepository lichKhoiHanhRepository,
            TourRepository tourRepository,
            KhachSanRepository khachSanRepository
    ) {
        this.lichKhoiHanhRepository = lichKhoiHanhRepository;
        this.tourRepository = tourRepository;
        this.khachSanRepository = khachSanRepository;
    }

    @Override
    public List<LichKhoiHanhDTO> getLichKhoiHanhVaKhachSanTheoTour(Long maTour) {
        List<LichKhoiHanh> dsLKH= lichKhoiHanhRepository.findByMaTourVaDangMoBan(maTour);
        return dsLKH.stream().map(lkh-> new LichKhoiHanhDTO(lkh.getMaLichKhoiHanh(),
                lkh.getNgayKhoiHanh(),lkh.getNgayKetThuc(),lkh.getSoChoToiDa(), lkh.getSoChoConLai(),
                lkh.getTrangThai().getTenHT(),lkh.getKhachSan().getTenKhachSan(),lkh.getKhachSan().getHangSao()))
                .toList();
    }

    @Override
    public LichKhoiHanh themVaCapNhatLichKhoiHanhVaKhachSanChoTour(LichKhoiHanh lichKhoiHanhMoi) {
        if(lichKhoiHanhMoi.getMaLichKhoiHanh()!=null){
            if(!lichKhoiHanhRepository.existsById(lichKhoiHanhMoi.getMaLichKhoiHanh())){
                throw new NotFoundException("Không tìm thấy lịch khởi hành có mã:"+lichKhoiHanhMoi.getMaLichKhoiHanh());
            }
        }
        return lichKhoiHanhRepository.save(lichKhoiHanhMoi);
    }

    @Override
    public boolean xoaLichKhoiHanh(Long maLichKH) {
        if(!lichKhoiHanhRepository.existsById(maLichKH)){
            throw new NotFoundException("Không tìm thấy lịch khởi hành có mã: "+maLichKH);
        }
        try{
            lichKhoiHanhRepository.deleteById(maLichKH);
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Lịch khởi hành đang còn khóa ngoại trỏ tới bảng khác, không thể xóa");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminLichKhoiHanhResponse> getAdminByMaTour(Long maTour) {
        if (!tourRepository.existsById(maTour)) {
            throw new NotFoundException("Không tìm thấy tour có mã: " + maTour);
        }
        return lichKhoiHanhRepository.findAllByMaTourForAdmin(maTour)
                .stream()
                .map(this::toAdminResponse)
                .toList();
    }

    @Override
    @Transactional
    public AdminLichKhoiHanhResponse saveAdmin(AdminLichKhoiHanhRequest req, Long maLichKhoiHanh) {
        LichKhoiHanh lkh;
        if (maLichKhoiHanh != null) {
            lkh = lichKhoiHanhRepository.findById(maLichKhoiHanh)
                    .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch khởi hành có mã: " + maLichKhoiHanh));
        } else {
            lkh = new LichKhoiHanh();
            if (!req.getNgayKhoiHanh().isAfter(LocalDateTime.now())) {
                throw new RuntimeException("Ngày khởi hành mới phải lớn hơn thời điểm hiện tại!");
            }
        }

        Tour tour = tourRepository.findById(req.getMaTour())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tour có mã: " + req.getMaTour()));
        KhachSan ks = khachSanRepository.findById(req.getMaKhachSan())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách sạn có mã: " + req.getMaKhachSan()));

        TrangThaiLichKhoiHanh statusEnum;
        try {
            statusEnum = TrangThaiLichKhoiHanh.valueOf(req.getTrangThai().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Trạng thái lịch khởi hành không hợp lệ!");
        }

        lkh.setTour(tour);
        lkh.setKhachSan(ks);
        lkh.setNgayKhoiHanh(req.getNgayKhoiHanh());
        lkh.setNgayKetThuc(req.getNgayKetThuc());
        lkh.setSoChoToiDa(req.getSoChoToiDa());
        lkh.setSoChoConLai(req.getSoChoConLai());
        lkh.setTrangThai(statusEnum);

        return toAdminResponse(lichKhoiHanhRepository.save(lkh));
    }

    private AdminLichKhoiHanhResponse toAdminResponse(LichKhoiHanh l) {
        return AdminLichKhoiHanhResponse.builder()
                .maLichKhoiHanh(l.getMaLichKhoiHanh())
                .maTour(l.getTour().getMaTour())
                .maKhachSan(l.getKhachSan().getMaKhachSan())
                .tenKhachSan(l.getKhachSan().getTenKhachSan())
                .hangSaoKhachSan(l.getKhachSan().getHangSao())
                .ngayKhoiHanh(l.getNgayKhoiHanh())
                .ngayKetThuc(l.getNgayKetThuc())
                .soChoToiDa(l.getSoChoToiDa())
                .soChoConLai(l.getSoChoConLai())
                .trangThai(l.getTrangThai() != null ? l.getTrangThai().name() : null)
                .tenTrangThai(l.getTrangThai() != null ? l.getTrangThai().getTenHT() : null)
                .build();
    }
}
