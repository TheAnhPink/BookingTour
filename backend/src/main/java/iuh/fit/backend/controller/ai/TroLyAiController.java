package iuh.fit.backend.controller.ai;

import iuh.fit.backend.dto.request.ai.HoiTroLyAiRequest;
import iuh.fit.backend.dto.response.ai.PhanHoiTroLyAiResponse;
import iuh.fit.backend.service.ai.KhoVectorRagService;
import iuh.fit.backend.service.ai.TroLyAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public/ai-chat")
@RequiredArgsConstructor
public class TroLyAiController {

    private final TroLyAiService troLyAiService;
    private final KhoVectorRagService khoVectorRagService;

    @PostMapping
    public ResponseEntity<PhanHoiTroLyAiResponse> troChuyen(@RequestBody HoiTroLyAiRequest yeuCau) {
        return ResponseEntity.ok(troLyAiService.traLoiTinNhan(yeuCau));
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> lamMoiDuLieuRag() {
        khoVectorRagService.xayDungLaiChiMuc();
        return ResponseEntity.ok(Map.of("message", "Đã cập nhật lại chỉ mục dữ liệu RAG."));
    }
}
