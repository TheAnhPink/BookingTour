package iuh.fit.backend.service.impl;

import iuh.fit.backend.entity.GioHangItem;
import iuh.fit.backend.repository.TourRepository;
import iuh.fit.backend.service.GioHangService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.parameters.P;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class GioHangServiceImpl implements GioHangService {
    private static final String GIO_HANG="gioHang";
    private final TourRepository tourRepository;

    public GioHangServiceImpl(TourRepository tourRepository) {
        this.tourRepository = tourRepository;
    }

    @Override
    public List<GioHangItem> getGioHang(HttpSession session) {
        List<GioHangItem> gioHang= (List<GioHangItem>) session.getAttribute(GIO_HANG);
        if(gioHang==null){
            session.setAttribute(GIO_HANG,new ArrayList<>());
        }
        return gioHang;
    }

    @Override
    public List<GioHangItem> themGioHang(Long maTour, int soLuong, HttpSession session) {
        if(soLuong<=0){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng phải lớn hơn 0"
            );
        }
        if (!tourRepository.existsById(maTour)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không tìm thấy tour"
            );
        }
        List<GioHangItem> gioHang= getGioHang(session);
        for (GioHangItem it: gioHang){
            if(Objects.equals(it.getMaTour(), maTour)){
                int slMoi= it.getSoLuong()+soLuong;
                it.setSoLuong(slMoi);
                session.setAttribute(GIO_HANG,gioHang);
                return gioHang;
            }
        }
        gioHang.add(new GioHangItem(maTour,soLuong));
        session.setAttribute(GIO_HANG,gioHang);
        return gioHang;
    }

    @Override
    public List<GioHangItem> capNhatSoLuong(Long maTour, int soLuong, HttpSession session) {
        if (soLuong < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số lượng phải từ 0 trở lên"
            );
        }
        if(soLuong==0){
            return xoaTour(maTour,session);
        }
        List<GioHangItem> gioHang = getGioHang(session);

        for (GioHangItem item : gioHang) {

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
    public List<GioHangItem> xoaTour(Long maTour, HttpSession session) {
        List<GioHangItem> gioHang= getGioHang(session);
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
