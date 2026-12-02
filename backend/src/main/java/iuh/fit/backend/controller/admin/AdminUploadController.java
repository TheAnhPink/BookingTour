package iuh.fit.backend.controller.admin;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Base64;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/upload")
public class AdminUploadController {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Path UPLOAD_DIR = Paths.get("uploads", "tours").toAbsolutePath().normalize();

    @Value("${app.imgbb.api-key:}")
    private String imgbbApiKey;
    //RestClient là công cụ của Spring dùng để Be gọi đến một API khác
    private final RestClient restClient = RestClient.create();

    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Vui lòng chọn một file ảnh hợp lệ!");
        }
//                            lấy kiểu dữ liệu của file
        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new RuntimeException("Chỉ chấp nhận file ảnh (jpg, jpeg, png, webp, gif)!");
        }
        // lấy đuôi file ảnh va kỉm tra
        String ext = resolveExtension(file.getOriginalFilename(), contentType);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new RuntimeException("Định dạng ảnh không được hỗ trợ! Chỉ chấp nhận: jpg, jpeg, png, webp, gif.");
        }

        // Nếu đã cấu hình API Key ImgBB -> thử đẩy lên ImgBB; nếu ImgBB lỗi/bị chặn thì tự động fallback lưu cục bộ
        if (imgbbApiKey != null && !imgbbApiKey.isBlank()) {
            try {
//                                gọi hàm up lên imgbb
                String cloudUrl = uploadToImgBB(file);
                return ResponseEntity.ok(Map.of(
                        "url", cloudUrl,
                        "storage", "imgbb"
                ));
            } catch (Exception ex) {
                System.err.println("[Upload] ImgBB thất bại (" + ex.getMessage() + "), tự động chuyển sang lưu cục bộ uploads/tours/");
            }
        }

        // Lỗi lưu trên api thì lưu tạm vào thư mục uploads/tours/
        try {
            Files.createDirectories(UPLOAD_DIR);
            String fileName = UUID.randomUUID() + "." + ext;
            Path targetPath = UPLOAD_DIR.resolve(fileName).normalize();
//                       lấy ảnh từ fe ra,      lưu
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/tours/")
                    .path(fileName)
                    .toUriString();

            return ResponseEntity.ok(Map.of(
                    "url", fileUrl,
                    "fileName", fileName,
                    "storage", "local"
            ));
        } catch (IOException e) {
            throw new RuntimeException("Lỗi lưu file ảnh trên server: " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private String uploadToImgBB(MultipartFile file) {
        try {

            String base64Image = Base64.getEncoder().encodeToString(file.getBytes());

            MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
            formData.add("image", base64Image);

            Map<String, Object> response = restClient.post()
                    .uri("https://api.imgbb.com/1/upload?key={key}", imgbbApiKey.trim())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(formData)
//            Gửi request và lấy response
                    .retrieve()
//            Đọc response thành Map
                    .body(Map.class);

            if (response != null && response.get("data") instanceof Map<?, ?> data) {
                Object url = data.get("url");
                if (url != null) {
                    return url.toString();
                }
            }
            throw new RuntimeException("ImgBB không trả về đường dẫn ảnh hợp lệ.");
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi tải ảnh lên ImgBB: " + e.getMessage());
        }
    }

    @DeleteMapping("/image")
    public ResponseEntity<Map<String, Object>> deleteImage(@RequestParam("url") String url) {
        if (url == null || !url.contains("/uploads/tours/")) {
            return ResponseEntity.ok(Map.of("deleted", false));
        }
        String fileName = url.substring(url.lastIndexOf("/uploads/tours/") + "/uploads/tours/".length());
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            throw new RuntimeException("Tên file không hợp lệ!");
        }

        try {
            Path targetPath = UPLOAD_DIR.resolve(fileName).normalize();
            boolean deleted = Files.deleteIfExists(targetPath);
            return ResponseEntity.ok(Map.of("deleted", deleted));
        } catch (IOException e) {
            throw new RuntimeException("Không thể xóa file ảnh: " + e.getMessage());
        }
    }

    private String resolveExtension(String originalFilename, String contentType) {
        if (originalFilename != null && originalFilename.contains(".")) {
            String rawExt = originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();
            if (ALLOWED_EXTENSIONS.contains(rawExt)) {
                return rawExt;
            }
        }
        return switch (contentType.toLowerCase()) {
            case "image/png" -> "png";
            case "image/webp" -> "webp";
            case "image/gif" -> "gif";
            default -> "jpg";
        };
    }
}
