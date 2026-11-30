package iuh.fit.backend.service;

import iuh.fit.backend.dto.request.DatTourRequest;
import iuh.fit.backend.dto.response.DatTourResponse;

public interface DatTourService {
    DatTourResponse datTour(DatTourRequest request, Long maNguoiDung);
    DatTourResponse datTourPublic(DatTourRequest request);
}