package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.admin.AdminLichTrinhRequest;
import iuh.fit.backend.dto.response.admin.AdminLichTrinhResponse;

import java.util.List;

public interface LichTrinhService {
    List<AdminLichTrinhResponse> getByMaTour(Long maTour);
    AdminLichTrinhResponse create(Long maTour, AdminLichTrinhRequest req);
    AdminLichTrinhResponse update(Long maLichTrinh, AdminLichTrinhRequest req);
    void delete(Long maLichTrinh);
}
