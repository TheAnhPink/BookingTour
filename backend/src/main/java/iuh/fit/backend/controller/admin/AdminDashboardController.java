package iuh.fit.backend.controller.admin;

import iuh.fit.backend.dto.response.admin.AdminDashboardResponse;
import iuh.fit.backend.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    // Lay du lieu tong quan va thong ke doanh thu theo nam
    @GetMapping
    public ResponseEntity<AdminDashboardResponse> getDashboard(
            @RequestParam(required = false) Integer nam
    ) {
        return ResponseEntity.ok(adminDashboardService.getDashboard(nam));
    }
}
