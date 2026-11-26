package iuh.fit.backend.security;


import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.entity.VaiTro;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
public class UserPrincipal implements UserDetails {

    private final Long maNguoiDung;
    private final String email;
    private final String matKhau;
    private final String hoTen;
    private final String authority;      // "ROLE_KHACH_HANG" | "ROLE_QUAN_TRI_VIEN"
    private final boolean trangThai;     // true = active, false = locked

    private UserPrincipal(Long maNguoiDung, String email, String matKhau,
                          String hoTen, String authority, boolean trangThai) {
        this.maNguoiDung = maNguoiDung;
        this.email = email;
        this.matKhau = matKhau;
        this.hoTen = hoTen;
        this.authority = authority;
        this.trangThai = trangThai;
    }

    public static UserPrincipal from(NguoiDung nd) {
        String role = (nd.getVaiTro() == VaiTro.QUAN_TRI_VIEN)
                ? "ROLE_QUAN_TRI_VIEN"
                : "ROLE_KHACH_HANG";
        return new UserPrincipal(
                nd.getMaNguoiDung(),
                nd.getEmail(),
                nd.getMatKhau(),
                nd.getHoTen(),
                role,
                Boolean.TRUE.equals(nd.getTrangThai())
        );
    }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(authority));
    }
    @Override public String getPassword() { return matKhau; }
    @Override public String getUsername() { return email; }
    @Override public boolean isAccountNonExpired() { return true; }
    @Override public boolean isAccountNonLocked() { return trangThai; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled() { return trangThai; }
}
