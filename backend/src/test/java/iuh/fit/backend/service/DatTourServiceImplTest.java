package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.DatTourRequest;
import iuh.fit.backend.dto.request.HanhKhachRequest;
import iuh.fit.backend.dto.response.DatTourResponse;
import iuh.fit.backend.entity.*;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.*;
import iuh.fit.backend.service.impl.DatTourServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatTourServiceImplTest {

    @Mock private DonHangRepository donHangRepository;
    @Mock private ChiTietDonHangRepository chiTietDonHangRepository;
    @Mock private HanhKhachRepository hanhKhachRepository;
    @Mock private LichKhoiHanhRepository lichKhoiHanhRepository;
    @Mock private NguoiDungRepository nguoiDungRepository;
    @Mock private KhuyenMaiRepository khuyenMaiRepository;
    @Mock private ThanhToanRepository thanhToanRepository;

    @InjectMocks
    private DatTourServiceImpl datTourService;

    private HanhKhachRequest taoHanhKhachNguoiLon(String ten) {
        HanhKhachRequest hk = new HanhKhachRequest();
        hk.setHoTen(ten);
        hk.setLoaiHanhKhach("NGUOI_LON");
        hk.setNgaySinh("1995-05-10");
        hk.setGioiTinh("Nam");
        hk.setCccdHoChieu("012345678901");
        return hk;
    }

    @Test
    void datTour_thanhCong_giamVip3PhanTramVaChuyenHetChoKhiVe0() {
        Tour tour = new Tour();
        tour.setMaTour(1L);
        tour.setGiaNguoiLon(new BigDecimal("2000000"));
        tour.setGiaTreEm(new BigDecimal("1500000"));
        tour.setGiaEmBe(new BigDecimal("500000"));

        LichKhoiHanh lich = new LichKhoiHanh();
        lich.setMaLichKhoiHanh(5L);
        lich.setTour(tour);
        lich.setSoChoToiDa(10);
        lich.setSoChoConLai(1);
        lich.setTrangThai(TrangThaiLichKhoiHanh.DANG_MO_BAN);

        NguoiDung user = new NguoiDung();
        user.setMaNguoiDung(2L);

        DatTourRequest req = new DatTourRequest();
        req.setMaLichKH(5L);
        req.setDanhSachHanhKhach(List.of(taoHanhKhachNguoiLon("Nguyễn Văn An")));
        req.setPhuongThucThanhToan("CHUYEN_KHOAN");

        when(lichKhoiHanhRepository.findByIdWithLock(5L)).thenReturn(Optional.of(lich));
        when(donHangRepository.countByNguoiDung_MaNguoiDungAndTrangThai(2L, TrangThaiDonHang.DA_XAC_NHAN)).thenReturn(3);
        when(nguoiDungRepository.findById(2L)).thenReturn(Optional.of(user));
        when(donHangRepository.save(any(DonHang.class))).thenAnswer(inv -> {
            DonHang dh = inv.getArgument(0);
            dh.setMaDonHang(99L);
            return dh;
        });
        when(chiTietDonHangRepository.save(any(ChiTietDonHang.class))).thenAnswer(inv -> inv.getArgument(0));

        DatTourResponse res = datTourService.datTour(req, 2L);

        assertEquals(99L, res.getMaDonHang());
        assertEquals(0, new BigDecimal("2000000").compareTo(res.getTongTien()));
        assertEquals(0, new BigDecimal("60000").compareTo(res.getTienGiam())); // 3% cua 2.000.000
        assertEquals(0, new BigDecimal("1940000").compareTo(res.getThanhTien()));
        assertEquals(0, lich.getSoChoConLai());
        assertEquals(TrangThaiLichKhoiHanh.HET_CHO, lich.getTrangThai());

        verify(donHangRepository).save(any(DonHang.class));
        verify(chiTietDonHangRepository).save(any(ChiTietDonHang.class));
        verify(hanhKhachRepository).saveAll(anyList());
        verify(thanhToanRepository).save(any(ThanhToan.class));
    }

    @Test
    void datTour_khongTimThayLichKhoiHanh_nemNotFoundException() {
        DatTourRequest req = new DatTourRequest();
        req.setMaLichKH(999L);
        req.setDanhSachHanhKhach(List.of(taoHanhKhachNguoiLon("Test")));

        when(lichKhoiHanhRepository.findByIdWithLock(999L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> datTourService.datTour(req, 1L));
        verify(donHangRepository, never()).save(any());
    }

    @Test
    void datTour_khongDuChoTrong_nemRuntimeException() {
        LichKhoiHanh lich = new LichKhoiHanh();
        lich.setMaLichKhoiHanh(5L);
        lich.setSoChoConLai(1);

        DatTourRequest req = new DatTourRequest();
        req.setMaLichKH(5L);
        req.setDanhSachHanhKhach(List.of(
                taoHanhKhachNguoiLon("Khách 1"),
                taoHanhKhachNguoiLon("Khách 2")
        ));

        when(lichKhoiHanhRepository.findByIdWithLock(5L)).thenReturn(Optional.of(lich));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> datTourService.datTour(req, 1L));
        assertTrue(ex.getMessage().contains("hết chỗ"));
        verify(donHangRepository, never()).save(any());
    }

    @Test
    void datTour_khuyenMaiHetLuot_nemRuntimeException() {
        Tour tour = new Tour();
        tour.setGiaNguoiLon(new BigDecimal("1000000"));
        tour.setGiaTreEm(new BigDecimal("750000"));
        tour.setGiaEmBe(new BigDecimal("250000"));

        LichKhoiHanh lich = new LichKhoiHanh();
        lich.setMaLichKhoiHanh(5L);
        lich.setTour(tour);
        lich.setSoChoConLai(5);

        KhuyenMai km = new KhuyenMai();
        km.setMaKhuyenMai(7L);
        km.setTrangThai(true);
        km.setSoLuongToiDa(10);
        km.setSoLuongDaDung(10); // da het luot

        DatTourRequest req = new DatTourRequest();
        req.setMaLichKH(5L);
        req.setMaKhuyenMai(7L);
        req.setDanhSachHanhKhach(List.of(taoHanhKhachNguoiLon("Khách 1")));

        when(lichKhoiHanhRepository.findByIdWithLock(5L)).thenReturn(Optional.of(lich));
        when(donHangRepository.countByNguoiDung_MaNguoiDungAndTrangThai(1L, TrangThaiDonHang.DA_XAC_NHAN)).thenReturn(0);
        when(khuyenMaiRepository.findById(7L)).thenReturn(Optional.of(km));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> datTourService.datTour(req, 1L));
        assertTrue(ex.getMessage().contains("hết lượt"));
        verify(donHangRepository, never()).save(any());
    }
}
