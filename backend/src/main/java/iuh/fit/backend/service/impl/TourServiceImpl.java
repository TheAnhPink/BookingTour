package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.request.admin.AdminTourRequest;
import iuh.fit.backend.dto.response.ChiTietTourDTO;
import iuh.fit.backend.dto.response.LichKhoiHanhDTO;
import iuh.fit.backend.dto.response.LichTrinhDTO;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.dto.response.admin.AdminTourRespone;
import iuh.fit.backend.entity.LoaiTour;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.entity.TrangThaiTour;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.service.ai.AiService;
import iuh.fit.backend.service.TourService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TourServiceImpl implements TourService {
    private final TourRepository tourRepository;
    private final AnhTourRepository anhTourRepository;
    private final LichTrinhTourRepository lichTrinhTourRepository;
    private final LichKhoiHanhRepository lichKhoiHanhRepository;
    private final LoaiTourRepository loaiTourRepository;
    private final AiService aiService;


    public TourServiceImpl(TourRepository tourRepository, AnhTourRepository anhTourRepository, LichTrinhTourRepository lichTrinhTourRepository, LichKhoiHanhRepository lichKhoiHanhRepository, LoaiTourRepository loaiTourRepository, AiService aiService) {
        this.tourRepository = tourRepository;
        this.anhTourRepository = anhTourRepository;
        this.lichTrinhTourRepository = lichTrinhTourRepository;
        this.lichKhoiHanhRepository = lichKhoiHanhRepository;
        this.loaiTourRepository = loaiTourRepository;
        this.aiService = aiService;
    }

    @Override
    public Page<TourDTO> getTours(String tenTim, Long maLoaiTim, String phongCach, BigDecimal giaMin,
                                  BigDecimal giaMax, LocalDate ngayKH, LocalDate ngayKT,
                                  int trang, int size) {

        // trang hiện tại, số phần tử, sắp xếp theo mã tour giảm dần
        Pageable pageable = PageRequest.of(trang, size, Sort.by("maTour").descending());

        // nếu rỗng hoặc toàn khoảng trắng thì gán null để Repo bỏ qua điều kiện này
        String searchKeyword = (tenTim != null && !tenTim.trim().isEmpty()) ? tenTim.trim() : null;

        // Xử lý phongCach (nếu rỗng thì gán null)
        String searchPhongCach = (phongCach != null && !phongCach.trim().isEmpty()) ? phongCach.trim() : null;

        // Truyền searchPhongCach vào Repository
        Page<Tour> pageTour = tourRepository.getTours(searchKeyword, maLoaiTim, searchPhongCach, giaMin, giaMax, ngayKH, ngayKT, pageable);

        return pageTour.map(tour -> new TourDTO(
                tour.getMaTour(),
                tour.getTenTour(),
                tour.getDiemDen(),
                tour.getGiaNguoiLon(),
                tour.getHinhAnhChinh(),
                tour.getLoaiTour() != null ? tour.getLoaiTour().getTenLoai() : "Chưa phân loại tour"
        ));
    }

    @Override
    public ChiTietTourDTO getChiTietTour(Long maTour){
        Tour tour= tourRepository.findById(maTour).orElseThrow(()-> new RuntimeException("Không tìm thấy tour có mã: "+ maTour));
        // lấy các ảnh của tour
        List<String> anhs= anhTourRepository.findByTour_MaTour(maTour)
                .stream().map(at->at.getDuongDan()).collect(Collectors.toList());
        // Lấy lịch trình của tour
        List<LichTrinhDTO> lichTrinhDTO= lichTrinhTourRepository.findByTour_MaTourOrderByNgayThuAsc(maTour)
                .stream().map(lt->new LichTrinhDTO(lt.getNgayThu(),lt.getTieuDe(),lt.getNoiDung())).toList();
        // Lấy lịch khởi hành kèm khách sạn
        List<LichKhoiHanhDTO> lichKhoiHanhDTOS= lichKhoiHanhRepository.findByMaTourVaDangMoBan(maTour)
                .stream().map(lkh->
                        new LichKhoiHanhDTO(lkh.getMaLichKhoiHanh(),lkh.getNgayKhoiHanh(),
                                lkh.getNgayKetThuc(),lkh.getSoChoToiDa(),lkh.getSoChoConLai(),
                                lkh.getTrangThai() != null ? lkh.getTrangThai().getTenHT() : "",lkh.getKhachSan().getTenKhachSan(),
                                lkh.getKhachSan().getHangSao()))
                .toList();

        return new ChiTietTourDTO(tour.getMaTour(),tour.getTenTour(),tour.getDiemDen(),
                tour.getMoTa(),tour.getThoiLuong(),tour.getPhuongTien(),tour.getGiaNguoiLon(),
                tour.getHinhAnhChinh(), tour.getLoaiTour()!=null ? tour.getLoaiTour().getTenLoai() : "Tour chưa được phân loại",
                tour.getMucDoVanDong(), anhs,lichTrinhDTO,lichKhoiHanhDTOS);
    }

    @Override
    public Tour save(Tour t) {
        if(t.getMaTour()!=null){
            if(!tourRepository.existsById(t.getMaTour())){
                throw new NotFoundException("Không tìm thấy tour có mã: " + t.getMaTour());
            }
        }
        return tourRepository.save(t);
    }

    @Override
    public boolean delete(Long maTour) {
        if(!tourRepository.existsById(maTour)){
            throw new NotFoundException("Không tìm thấy tour có mã: "+ maTour);
        }
        try {
            tourRepository.deleteById(maTour);
            tourRepository.flush();
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa Tour này vì đã có khách hàng đặt. Vui lòng chuyển trạng thái sang TẠM NGỪNG trước khi xóa");
        }
    }
    // admin
    @Override
    @Transactional(readOnly = true)
    public Page<AdminTourRespone> getAdminTours(String tenTim, Long maLoaiTim, String trangThai, int trang, int size) {
        Pageable pageable = PageRequest.of(trang, size, Sort.by("maTour").descending());
        String keyword = (tenTim != null && !tenTim.trim().isEmpty()) ? tenTim.trim() : null;
        TrangThaiTour statusEnum = null;
        if (trangThai != null && !trangThai.trim().isEmpty()) {
            try {
                statusEnum = TrangThaiTour.valueOf(trangThai.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new RuntimeException("Trạng thái tour không hợp lệ: " + trangThai);
            }
        }
        return tourRepository.getAdminTours(keyword, maLoaiTim, statusEnum, pageable)
                .map(this::toAdminTourResponse);
    }
    @Override
    @Transactional(readOnly = true)
    public AdminTourRespone getAdminTourById(Long maTour) {
        Tour tour = tourRepository.findById(maTour)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tour có mã: " + maTour));
        return toAdminTourResponse(tour);
    }
    @Override
    @Transactional
    public AdminTourRespone saveAdminTour(AdminTourRequest req, Long maTour) {
        Tour tour;
        if (maTour != null) {
            tour = tourRepository.findById(maTour)
                    .orElseThrow(() -> new NotFoundException("Không tìm thấy tour có mã: " + maTour));
        } else {
            tour = new Tour();
        }
        LoaiTour loaiTour = loaiTourRepository.findById(req.getMaLoaiTour())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy loại tour có mã: " + req.getMaLoaiTour()));
        TrangThaiTour trangThaiEnum;
        try {
            trangThaiEnum = TrangThaiTour.valueOf(req.getTrangThai().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Trạng thái tour chỉ chấp nhận HOAT_DONG hoặc TAM_NGUNG");
        }
        tour.setTenTour(req.getTenTour().trim());
        tour.setDiemDen(req.getDiemDen().trim());
        tour.setMoTa(req.getMoTa());
        tour.setThoiLuong(req.getThoiLuong().trim());
        tour.setPhuongTien(req.getPhuongTien().trim());
        tour.setTieuChuanLuuTru(req.getTieuChuanLuuTru());
        tour.setGiaNguoiLon(req.getGiaNguoiLon());
        tour.setGiaTreEm(req.getGiaTreEm());
        tour.setGiaEmBe(req.getGiaEmBe());
        tour.setPhongCach(req.getPhongCach());
        tour.setMucDoVanDong(req.getMucDoVanDong());
        tour.setHinhAnhChinh(req.getHinhAnhChinh().trim());
        tour.setTrangThai(trangThaiEnum);
        tour.setLoaiTour(loaiTour);
        Tour saved = tourRepository.save(tour);
        return toAdminTourResponse(saved);
    }

    @Override
    public List<TourDTO> getToursByAiFeeling(String userInput) {
        String keywords = aiService.extractKeywords(userInput);

        List<TourDTO> results = new ArrayList<>();
        String[] keywordArray = keywords.split(",");

        for (String kw : keywordArray) {
            String cleanKw = kw.trim();
            if (cleanKw.isEmpty()) continue;
            results.addAll(tourRepository.searchByAiKeywords(cleanKw, PageRequest.of(0, 3)));
        }

        List<TourDTO> uniqueResults = results.stream()
                .distinct()
                .limit(6)
                .collect(Collectors.toList());

        if (uniqueResults.isEmpty()) {
            return tourRepository.findFeaturedTours(TrangThaiTour.HOAT_DONG, PageRequest.of(0, 6));
        }

        return uniqueResults;
    }

    private AdminTourRespone toAdminTourResponse(Tour t) {
        return AdminTourRespone.builder()
                .maTour(t.getMaTour())
                .tenTour(t.getTenTour())
                .diemDen(t.getDiemDen())
                .moTa(t.getMoTa())
                .thoiLuong(t.getThoiLuong())
                .phuongTien(t.getPhuongTien())
                .tieuChuanLuuTru(t.getTieuChuanLuuTru())
                .giaNguoiLon(t.getGiaNguoiLon())
                .giaTreEm(t.getGiaTreEm())
                .giaEmBe(t.getGiaEmBe())
                .phongCach(t.getPhongCach())
                .mucDoVanDong(t.getMucDoVanDong())
                .hinhAnhChinh(t.getHinhAnhChinh())
                .trangThai(t.getTrangThai() != null ? t.getTrangThai().name() : null)
                .tenTrangThai(t.getTrangThai() != null ? t.getTrangThai().getTenHT() : null)
                .maLoaiTour(t.getLoaiTour() != null ? t.getLoaiTour().getMaLoaiTour() : null)
                .tenLoaiTour(t.getLoaiTour() != null ? t.getLoaiTour().getTenLoai() : null)
                .build();
    }
}