
package iuh.fit.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secretKey;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    // Tạo khóa bí mật
    private SecretKey getChuKyKhoa() {
        byte[] keyBytes = Base64.getDecoder().decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Tạo Token
    public String generateToken(String email, Long maNguoiDung, String authority) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(email)
                .claim("maNguoiDung", maNguoiDung)
                .claim("quyen", authority)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(getChuKyKhoa())
                .compact();
    }

    private Claims docAllThongTinToken(String token) {
        return Jwts.parser()
                .verifyWith(getChuKyKhoa())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Lấy email
    public String extractUsername(String token) {
        return docAllThongTinToken(token).getSubject();
    }

    // Lấy ngày hết hạn
    public Date extractExpiration(String token) {
        return docAllThongTinToken(token).getExpiration();
    }

    public Long extractMaNguoiDung(String token) {
        return docAllThongTinToken(token).get("maNguoiDung", Long.class);
    }

    // Kiểm tra Token
    public boolean isTokenValid(String token, String email) {
        try {
            Claims claims = docAllThongTinToken(token);
            return email.equals(claims.getSubject())
                    && claims.getExpiration().after(new Date());

        } catch (Exception e) {
            return false;
        }
    }
}
