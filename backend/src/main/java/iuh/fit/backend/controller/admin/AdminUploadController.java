package iuh.fit.backend.controller.admin;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/upload")
public class AdminUploadController {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Path UPLOAD_DIR = Paths.get("uploads", "tours").toAbsolutePath().normalize();

    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Vui lòng chọn một file ảnh hợp lệ!");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new RuntimeException("Chỉ chấp nhận file ảnh (jpg, jpeg, png, webp, gif)!");
        }

        String ext = resolveExtension(file.getOriginalFilename(), contentType);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new RuntimeException("Định dạng ảnh không được hỗ trợ! Chỉ chấp nhận: jpg, jpeg, png, webp, gif.");
        }

        try {
            Files.createDirectories(UPLOAD_DIR);
            String fileName = UUID.randomUUID() + "." + ext;
            Path targetPath = UPLOAD_DIR.resolve(fileName).normalize();
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/tours/")
                    .path(fileName)
                    .toUriString();

            return ResponseEntity.ok(Map.of(
                    "url", fileUrl,
                    "fileName", fileName
            ));
        } catch (IOException e) {
            throw new RuntimeException("Lỗi lưu file ảnh trên server: " + e.getMessage());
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
