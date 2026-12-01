package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.response.HeaderSearchResponse;
import iuh.fit.backend.service.TimKiemService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tim-kiem")
public class TimKiemController {

    private final TimKiemService timKiemService;

    public TimKiemController(TimKiemService timKiemService) {
        this.timKiemService = timKiemService;
    }

    @GetMapping("/goi-y")
    public ResponseEntity<HeaderSearchResponse> goiY(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "limit", defaultValue = "5") int limit
    ) {
        return ResponseEntity.ok(timKiemService.goiYTimKiem(q, limit));
    }
}