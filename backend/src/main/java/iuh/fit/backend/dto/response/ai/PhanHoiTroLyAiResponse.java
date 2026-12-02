package iuh.fit.backend.dto.response.ai;

import iuh.fit.backend.dto.response.TourDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PhanHoiTroLyAiResponse {
    private String reply;
    private List<TourDTO> suggestedTours;
    private boolean yeuCauDangNhap;
}
