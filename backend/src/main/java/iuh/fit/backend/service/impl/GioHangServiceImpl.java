package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.GioHangResponse;
import iuh.fit.backend.dto.response.TourDTO;
import iuh.fit.backend.entity.Tour;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.GioHangService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class GioHangServiceImpl implements GioHangService {
    private static final String GIO_HANG="gioHang";
    private final TourRepository tourRepository;

    public GioHangServiceImpl(TourRepository tourRepository) {
        this.tourRepository = tourRepository;
    }

    @Override
    public List<GioHangResponse> getGioHang(HttpSession session) {
        List<GioHangResponse> gioHang= (List<GioHangResponse>) session.getAttribute(GIO_HANG);
        if(gioHang==null){
            gioHang=new ArrayList<>();
            session.setAttribute(GIO_HANG,gioHang);
        }
        return gioHang;
    }

    @Override
    public List<GioHangResponse> themGioHang(Long maTour, int soLuong, HttpSession session) {
        if(soLuong<=0){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng phải lớn hơn 0"
            );
        }
        Tour tour = tourRepository.findById(maTour)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tour"
                ));
        List<GioHangResponse> gioHang= getGioHang(session);
        for (GioHangResponse it: gioHang){
            if(Objects.equals(it.getMaTour(), maTour)){
                int slMoi= it.getSoLuong()+soLuong;
                it.setSoLuong(slMoi);
                session.setAttribute(GIO_HANG,gioHang);
                return gioHang;
            }
        }

        gioHang.add(new GioHangResponse(tour.getMaTour(),tour.getTenTour(),tour.getGiaNguoiLon(),tour.getHinhAnhChinh(),soLuong));
        session.setAttribute(GIO_HANG,gioHang);
        return gioHang;
    }

    @Override
    public List<GioHangResponse> capNhatSoLuong(Long maTour, int soLuong, HttpSession session) {
        if (soLuong < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng phải từ 0 trở lên"
            );
        }
        if(soLuong==0){
            return xoaTour(maTour,session);
        }
        List<GioHangResponse> gioHang = getGioHang(session);

        for (GioHangResponse item : gioHang) {

            if (Objects.equals(item.getMaTour(), maTour)) {
                item.setSoLuong(soLuong);

                session.setAttribute(GIO_HANG, gioHang);

                return gioHang;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Tour không có trong giỏ hàng"
        );
    }

    @Override
    public List<GioHangResponse> xoaTour(Long maTour, HttpSession session) {
        List<GioHangResponse> gioHang= getGioHang(session);
        boolean daXoa=gioHang.removeIf(it-> Objects.equals(it.getMaTour(), maTour));
        if (!daXoa) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Tour không có trong giỏ hàng"
            );
        }

        session.setAttribute(GIO_HANG, gioHang);
        return gioHang;
    }

    @Override
    public void xoaGioHang(HttpSession session) {
        session.removeAttribute(GIO_HANG);
    }
}
