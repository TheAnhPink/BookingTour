package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.response.LichKhoiHanhDTO;
import iuh.fit.backend.entity.LichKhoiHanh;
import iuh.fit.backend.service.LichKhoiHanhService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lich-khoi-hanh")
public class LichKhoiHanhController {
    private final LichKhoiHanhService lichKhoiHanhService;

    public LichKhoiHanhController(LichKhoiHanhService lichKhoiHanhService) {
        this.lichKhoiHanhService = lichKhoiHanhService;
    }

    @GetMapping
    public List<LichKhoiHanhDTO> hienThiLichKhoiHanhVaKhachSanChoTour(@RequestParam("maTour") Long maTour){
        return lichKhoiHanhService.getLichKhoiHanhVaKhachSanTheoTour(maTour);
    }


}
