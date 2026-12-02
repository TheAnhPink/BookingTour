package iuh.fit.backend.dto.request.ai;

import lombok.Data;

import java.util.List;

@Data
public class HoiTroLyAiRequest {
    private String message;
    private List<TinNhanLichSu> history;
    private Boolean daDangNhap;
    private String tenNguoiDung;

    @Data
    public static class TinNhanLichSu {
        private String role;
        private String content;
    }
}
