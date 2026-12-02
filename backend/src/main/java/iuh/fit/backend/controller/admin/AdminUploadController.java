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

    private static final Set<String> DUOI_ANH_HOP_LE = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Path THU_MUC_LUU_ANH = Paths.get("uploads", "tours").toAbsolutePath().normalize();

    @Value("${app.imgbb.api-key:}")
    private String khoaApiImgBB;

    // RestClient dung de goi API ben ngoai (ImgBB)
    private final RestClient boGoiApi = RestClient.create();

    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile fileAnh) {
        if (fileAnh == null || fileAnh.isEmpty()) {
            throw new RuntimeException("Vui lòng chọn một file ảnh hợp lệ!");
        }

        String loaiFile = fileAnh.getContentType();
        if (loaiFile == null || !loaiFile.toLowerCase().startsWith("image/")) {
            throw new RuntimeException("Chỉ chấp nhận file ảnh (jpg, jpeg, png, webp, gif)!");
        }

        String duoiFile = layDuoiFile(fileAnh.getOriginalFilename(), loaiFile);
        if (!DUOI_ANH_HOP_LE.contains(duoiFile)) {
            throw new RuntimeException("Định dạng ảnh không được hỗ trợ! Chỉ chấp nhận: jpg, jpeg, png, webp, gif.");
        }

        // co key ImgBB thi up len ImgBB truoc, neu loi thi tu luu ve may chu
        if (khoaApiImgBB != null && !khoaApiImgBB.isBlank()) {
            try {
                String linkAnhCloud = taiAnhLenImgBB(fileAnh);
                return ResponseEntity.ok(Map.of(
                        "url", linkAnhCloud,
                        "storage", "imgbb"
                ));
            } catch (Exception ex) {
                System.err.println("[Upload] ImgBB thất bại (" + ex.getMessage() + "), chuyển sang lưu cục bộ uploads/tours/");
            }
        }

        // luu anh vao thu muc uploads/tours/ tren server
        try {
            Files.createDirectories(THU_MUC_LUU_ANH);
            String tenFileMoi = UUID.randomUUID() + "." + duoiFile;
            Path duongDanLuu = THU_MUC_LUU_ANH.resolve(tenFileMoi).normalize();
            Files.copy(fileAnh.getInputStream(), duongDanLuu, StandardCopyOption.REPLACE_EXISTING);

            String linkAnh = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/tours/")
                    .path(tenFileMoi)
                    .toUriString();

            return ResponseEntity.ok(Map.of(
                    "url", linkAnh,
                    "fileName", tenFileMoi,
                    "storage", "local"
            ));
        } catch (IOException e) {
            throw new RuntimeException("Lỗi lưu file ảnh trên server: " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private String taiAnhLenImgBB(MultipartFile fileAnh) {
        try {
            String anhBase64 = Base64.getEncoder().encodeToString(fileAnh.getBytes());

            MultiValueMap<String, String> duLieuForm = new LinkedMultiValueMap<>();
            duLieuForm.add("image", anhBase64);

            Map<String, Object> phanHoi = boGoiApi.post()
                    .uri("https://api.imgbb.com/1/upload?key={key}", khoaApiImgBB.trim())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(duLieuForm)
                    .retrieve()
                    .body(Map.class);

            if (phanHoi != null && phanHoi.get("data") instanceof Map<?, ?> duLieu) {
                Object linkAnh = duLieu.get("url");
                if (linkAnh != null) {
                    return linkAnh.toString();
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
    public ResponseEntity<Map<String, Object>> deleteImage(@RequestParam("url") String duongDanAnh) {
        if (duongDanAnh == null || !duongDanAnh.contains("/uploads/tours/")) {
            return ResponseEntity.ok(Map.of("deleted", false));
        }

        String tenFile = duongDanAnh.substring(duongDanAnh.lastIndexOf("/uploads/tours/") + "/uploads/tours/".length());
        if (tenFile.contains("..") || tenFile.contains("/") || tenFile.contains("\\")) {
            throw new RuntimeException("Tên file không hợp lệ!");
        }

        try {
            Path duongDanFile = THU_MUC_LUU_ANH.resolve(tenFile).normalize();
            boolean daXoa = Files.deleteIfExists(duongDanFile);
            return ResponseEntity.ok(Map.of("deleted", daXoa));
        } catch (IOException e) {
            throw new RuntimeException("Không thể xóa file ảnh: " + e.getMessage());
        }
    }

    private String layDuoiFile(String tenFileGoc, String loaiFile) {
        if (tenFileGoc != null && tenFileGoc.contains(".")) {
            String duoi = tenFileGoc.substring(tenFileGoc.lastIndexOf('.') + 1).toLowerCase();
            if (DUOI_ANH_HOP_LE.contains(duoi)) {
                return duoi;
            }
        }
        return switch (loaiFile.toLowerCase()) {
            case "image/png" -> "png";
            case "image/webp" -> "webp";
            case "image/gif" -> "gif";
            default -> "jpg";
        };
    }
}
