package iuh.fit.backend.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DangNhapResponse {
    private String accessToken;
    private String tokenType;    // "Bearer"
    private Long expiresIn;      // giây
    private NguoiDungDTO nguoiDung;
}