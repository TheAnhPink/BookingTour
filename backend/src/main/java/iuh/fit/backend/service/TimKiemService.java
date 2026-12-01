package iuh.fit.backend.service;

import iuh.fit.backend.dto.response.HeaderSearchResponse;

public interface TimKiemService {
    HeaderSearchResponse goiYTimKiem(String keyword, int limit);
}