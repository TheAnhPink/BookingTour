package iuh.fit.backend.config;

import iuh.fit.backend.security.CustomUserDetailsService;
import iuh.fit.backend.security.JwtAuthenticationEntryPoint;
import iuh.fit.backend.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final CustomUserDetailsService userDetailsService;
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint,
                          CustomUserDetailsService userDetailsService,
                          CorsConfigurationSource corsConfigurationSource) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.jwtAuthenticationEntryPoint = jwtAuthenticationEntryPoint;
        this.userDetailsService = userDetailsService;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        // 10 là mức độ khó của việc tính toán mã hóa
        return new BCryptPasswordEncoder(10);
    }

    @Bean
//   cấu hình cách Spring Security kiểm tra tài khoản và mật khẩu khi đăng nhập
    public DaoAuthenticationProvider daoAuthenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                //              STATELESS là Backend không sử dụng HTTP Session để lưu trạng thái đăng nhập
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e.authenticationEntryPoint(jwtAuthenticationEntryPoint))
                .authorizeHttpRequests(auth -> auth
                        // Auth công khai (chỉ mở đăng ký, đăng nhập, đăng xuất)
                        .requestMatchers("/api/auth/dang-ky", "/api/auth/dang-nhap", "/api/auth/dang-xuat").permitAll()
                        // Các API Auth cần JWT hợp lệ (trả 401 nếu thiếu/hết hạn token)
                        .requestMatchers("/api/auth/me", "/api/auth/doi-mat-khau").authenticated()

                        // Public GET (tour, loại, ks, km, đánh giá, tìm kiếm gợi ý)
                        .requestMatchers(HttpMethod.GET,
                                "/api/home/**",
                                "/api/tour/**",
                                "/api/loai-tour/**",
                                "/api/khach-san/**",
                                "/api/khuyen-mai/**",
                                "/api/danh-gia/**",
                                "/api/tim-kiem/**").permitAll()
                        // Gợi ý tour theo cảm xúc AI (/insight) mở cho cả khách chưa đăng nhập
                        .requestMatchers(HttpMethod.POST, "/api/tour/ai-feeling").permitAll()
                        .requestMatchers("/api/gio-hang/**").permitAll()
                        // Tài liệu API Swagger / OpenAPI
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        // Static file (ảnh tour upload lên)
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers("/error").permitAll()
                        // Thanh toán và chat AI công khai
                        .requestMatchers(
                                "/api/public/thanh-toan/**",
                                "/api/public/ai-chat/**",
                                "/api/webhook/thanh-toan/**").permitAll()

                        // Admin
                        .requestMatchers("/api/admin/**").hasRole("QUAN_TRI_VIEN")

                        // Customer (bao gồm cả admin được quyền)
                        .requestMatchers("/api/customer/**").hasAnyRole("KHACH_HANG", "QUAN_TRI_VIEN")

                        // Còn lại phải đăng nhập
                        .anyRequest().authenticated()
                )
                // đăng ký cách xác thực theo hàm đã tạo phía trên
                .authenticationProvider(daoAuthenticationProvider())
//        Khi fe gửi request có JWT, Spring Security sẽ cho request đi qua JwtAuthenticationFilter trước UsernamePasswordAuthenticationFilter
//                lớp jwtAuthenticationFilter kiểm tra xem fe có gửi jwt qua ko
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}