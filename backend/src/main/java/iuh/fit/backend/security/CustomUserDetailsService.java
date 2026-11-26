package iuh.fit.backend.security;

import iuh.fit.backend.entity.NguoiDung;
import iuh.fit.backend.repository.NguoiDungRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final NguoiDungRepository nguoiDungRepository;

    public CustomUserDetailsService(NguoiDungRepository nguoiDungRepository) {
        this.nguoiDungRepository = nguoiDungRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String tendn) throws UsernameNotFoundException {
        String boKhoangTrang = tendn == null ? "" : tendn.trim();

        //Thử email trước, không có thì thử SĐT
        NguoiDung nd = nguoiDungRepository.findByEmail(boKhoangTrang)
                .or(() -> nguoiDungRepository.findBySoDienThoai(boKhoangTrang))
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Không tìm thấy tài khoản với email hoặc SĐT: " + tendn));

        return UserPrincipal.from(nd);
    }
}