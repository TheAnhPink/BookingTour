package iuh.fit.backend.service.impl;

import iuh.fit.backend.dto.response.LichKhoiHanhDTO;
import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.exception.NotFoundException;
import iuh.fit.backend.repository.LichKhoiHanhRepository;
import iuh.fit.backend.service.LichKhoiHanhService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LichKhoiHanhServiceImpl implements LichKhoiHanhService {
    private final LichKhoiHanhRepository lichKhoiHanhRepository;

    public LichKhoiHanhServiceImpl(LichKhoiHanhRepository lichKhoiHanhRepository) {
        this.lichKhoiHanhRepository = lichKhoiHanhRepository;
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
}
