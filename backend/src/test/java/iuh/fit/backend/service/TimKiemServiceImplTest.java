package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.HeaderSearchResponse;
import iuh.fit.backend.entity.KhuyenMai;
import iuh.fit.backend.entity.LoaiGiamGia;
import iuh.fit.backend.entity.LoaiTour;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.repository.KhuyenMaiRepository;
import iuh.fit.backend.repository.LoaiTourRepository;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.impl.TimKiemServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TimKiemServiceImplTest {

    @Mock private TourRepository tourRepository;
    @Mock private LoaiTourRepository loaiTourRepository;
    @Mock private KhuyenMaiRepository khuyenMaiRepository;

    @InjectMocks
    private TimKiemServiceImpl timKiemService;

    @Test
    void goiYTimKiem_tuKhoaRong_traVeRongVaKhongGoiDb() {
        HeaderSearchResponse res = timKiemService.goiYTimKiem("   ", 5);

        assertTrue(res.tours().isEmpty());
        assertTrue(res.loaiTours().isEmpty());
        assertTrue(res.deals().isEmpty());
        verifyNoInteractions(tourRepository, loaiTourRepository, khuyenMaiRepository);
    }

    @Test
    void goiYTimKiem_tuKhoaHopLe_gioiHanToiDa10VaTraDung3Nhom() {
        LoaiTour loai = new LoaiTour();
        loai.setMaLoaiTour(1L);
        loai.setTenLoai("Tour Biển Đảo");

        Tour tour = new Tour();
        tour.setMaTour(10L);
        tour.setTenTour("Tour Đà Nẵng 3N2Đ");
        tour.setDiemDen("Đà Nẵng");
        tour.setGiaNguoiLon(new BigDecimal("3500000"));
        tour.setLoaiTour(loai);

        KhuyenMai km = new KhuyenMai();
        km.setMaKhuyenMai(2L);
        km.setTenChuongTrinh("Ưu đãi hè Đà Nẵng");
        km.setLoaiGiamGia(LoaiGiamGia.PHAN_TRAM);
        km.setGiaTriGiam(new BigDecimal("15"));

        when(tourRepository.searchForHeader(eq("đà nẵng"), any(Pageable.class))).thenReturn(List.of(tour));
        when(loaiTourRepository.searchForHeader(eq("đà nẵng"), any(Pageable.class))).thenReturn(List.of(loai));
        when(khuyenMaiRepository.findAll()).thenReturn(List.of(km));

        HeaderSearchResponse res = timKiemService.goiYTimKiem("đà nẵng", 999);

        assertEquals(1, res.tours().size());
        assertEquals("Tour Đà Nẵng 3N2Đ", res.tours().get(0).getTenTour());
        assertEquals(1, res.loaiTours().size());
        assertEquals(1, res.deals().size());

        ArgumentCaptor<Pageable> pageCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(tourRepository).searchForHeader(eq("đà nẵng"), pageCaptor.capture());
        assertEquals(10, pageCaptor.getValue().getPageSize());
    }
}
