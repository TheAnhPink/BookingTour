package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.admin.AdminDashboardResponse;

public interface AdminDashboardService {
    AdminDashboardResponse getDashboard(Integer nam);
}
