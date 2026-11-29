package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.GioHangResponse;
import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.repository.LichKhoiHanhRepository;
import iuh.fit.backend.service.GioHangService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class GioHangServiceImpl implements GioHangService {
    private static final String GIO_HANG_KEY = "gioHang";
    private final LichKhoiHanhRepository lichKhoiHanhRepository;

    public GioHangServiceImpl(LichKhoiHanhRepository lichKhoiHanhRepository) {
        this.lichKhoiHanhRepository = lichKhoiHanhRepository;
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<GioHangResponse> getGioHang(HttpSession session) {
        List<GioHangResponse> gioHang = (List<GioHangResponse>) session.getAttribute(GIO_HANG_KEY);
        if (gioHang == null) {
            gioHang = new ArrayList<>();
            session.setAttribute(GIO_HANG_KEY, gioHang);
        }
        return gioHang;
    }

    @Override
    public List<GioHangResponse> themGioHang(Long maLichKhoiHanh, int slNL, int slTE, int slEB, HttpSession session) {
        if (slNL + slTE + slEB <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tổng số lượng khách phải lớn hơn 0");
        }

        // Tìm lịch khởi hành để lấy thông tin giá và tour
        LichKhoiHanh lkh = lichKhoiHanhRepository.findById(maLichKhoiHanh)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch khởi hành"));

        List<GioHangResponse> gioHang = getGioHang(session);

        // Kiểm tra xem lịch khởi hành này đã có trong giỏ chưa
        for (GioHangResponse item : gioHang) {
            if (Objects.equals(item.getMaLichKhoiHanh(), maLichKhoiHanh)) {
                // Nếu có rồi thì cộng dồn số lượng
                item.setSoLuongNguoiLon(item.getSoLuongNguoiLon() + slNL);
                item.setSoLuongTreEm(item.getSoLuongTreEm() + slTE);
                item.setSoLuongEmBe(item.getSoLuongEmBe() + slEB);
                tinhTongTien(item);
                session.setAttribute(GIO_HANG_KEY, gioHang);
                return gioHang;
            }
        }

        // Nếu chưa có thì tạo mới
        GioHangResponse moi = new GioHangResponse();
        moi.setMaLichKhoiHanh(lkh.getMaLichKhoiHanh());
        moi.setMaTour(lkh.getTour().getMaTour());
        moi.setTenTour(lkh.getTour().getTenTour());
        moi.setHinhAnh(lkh.getTour().getHinhAnhChinh());
        moi.setNgayKhoiHanh(lkh.getNgayKhoiHanh());

        moi.setGiaNguoiLon(lkh.getTour().getGiaNguoiLon());
        moi.setGiaTreEm(lkh.getTour().getGiaTreEm());
        moi.setGiaEmBe(lkh.getTour().getGiaEmBe());

        moi.setSoLuongNguoiLon(slNL);
        moi.setSoLuongTreEm(slTE);
        moi.setSoLuongEmBe(slEB);

        tinhTongTien(moi);
        gioHang.add(moi);
        session.setAttribute(GIO_HANG_KEY, gioHang);

        return gioHang;
    }

    @Override
    public List<GioHangResponse> capNhatSoLuong(Long maLichKhoiHanh, int slNL, int slTE, int slEB, HttpSession session) {
        if (slNL < 0 || slTE < 0 || slEB < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng không hợp lệ");
        }
        // Nếu tổng số lượng = 0 thì coi như xóa khỏi giỏ
        if (slNL + slTE + slEB == 0) {
            return xoaTour(maLichKhoiHanh, session);
        }

        List<GioHangResponse> gioHang = getGioHang(session);
        for (GioHangResponse item : gioHang) {
            if (Objects.equals(item.getMaLichKhoiHanh(), maLichKhoiHanh)) {
                item.setSoLuongNguoiLon(slNL);
                item.setSoLuongTreEm(slTE);
                item.setSoLuongEmBe(slEB);
                tinhTongTien(item);
                session.setAttribute(GIO_HANG_KEY, gioHang);
                return gioHang;
            }
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lịch khởi hành không có trong giỏ hàng");
    }

    @Override
    public List<GioHangResponse> xoaTour(Long maLichKhoiHanh, HttpSession session) {
        List<GioHangResponse> gioHang = getGioHang(session);
        boolean daXoa = gioHang.removeIf(it -> Objects.equals(it.getMaLichKhoiHanh(), maLichKhoiHanh));
        if (!daXoa) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lịch khởi hành không có trong giỏ hàng");
        }
        session.setAttribute(GIO_HANG_KEY, gioHang);
        return gioHang;
    }

    @Override
    public void xoaGioHang(HttpSession session) {
        session.removeAttribute(GIO_HANG_KEY);
    }

    // Hàm phụ trợ: Tự động tính lại tổng tiền mỗi khi thay đổi số lượng
    private void tinhTongTien(GioHangResponse item) {
        BigDecimal tienNL = item.getGiaNguoiLon().multiply(BigDecimal.valueOf(item.getSoLuongNguoiLon()));
        BigDecimal tienTE = item.getGiaTreEm().multiply(BigDecimal.valueOf(item.getSoLuongTreEm()));
        BigDecimal tienEB = item.getGiaEmBe().multiply(BigDecimal.valueOf(item.getSoLuongEmBe()));
        item.setTongTien(tienNL.add(tienTE).add(tienEB));
    }
}