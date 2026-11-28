package iuh.fit.backend.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DangNhapResponse {
    private String maTruyCap;
    private String loaiToken;
    private Long thoiGianHetHan;      // giây
    private NguoiDungDTO nguoiDung;
}