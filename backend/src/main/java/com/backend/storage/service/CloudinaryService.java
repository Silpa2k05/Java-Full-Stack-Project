package com.backend.storage.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudinaryService {

    private final Cloudinary cloudinary;

    private static final List<String> VIDEO_EXTENSIONS = Arrays.asList("mp4", "mov", "avi", "mkv", "webm", "flv", "wmv");
    private static final List<String> RAW_EXTENSIONS = Arrays.asList("pdf", "doc", "docx", "xls", "xlsx", "csv", "txt", "zip", "jar", "rar", "7z");

    /**
     * Upload multipart file to Cloudinary
     */
    public Map<String, Object> uploadFile(MultipartFile file, String folder) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty");
        }

        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String ext = "";
        String baseName = originalFilename;
        if (originalFilename.contains(".")) {
            int dotIdx = originalFilename.lastIndexOf(".");
            ext = originalFilename.substring(dotIdx);
            baseName = originalFilename.substring(0, dotIdx);
        }

        String sanitizedName = baseName.replaceAll("[^a-zA-Z0-9_-]", "_");
        String publicId = (folder != null ? folder + "/" : "uploads/") + System.currentTimeMillis() + "_" + sanitizedName + ext;
        String resourceType = inferResourceType(originalFilename);

        Map<String, Object> params = ObjectUtils.asMap(
                "public_id", publicId,
                "resource_type", resourceType,
                "use_filename", true,
                "unique_filename", false
        );

        Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), params);
        String url = (String) uploadResult.get("secure_url");
        String resType = (String) uploadResult.get("resource_type");
        String finalPublicId = (String) uploadResult.get("public_id");

        log.info("Successfully uploaded file to Cloudinary: {} (resource_type: {})", url, resType);

        Map<String, Object> response = new HashMap<>();
        response.put("url", url);
        response.put("publicId", finalPublicId);
        response.put("resourceType", resType);
        response.put("originalName", originalFilename);
        return response;
    }

    /**
     * Delete a single file from Cloudinary given its secure URL
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) return;

        try {
            String publicIdWithExt = extractPublicId(fileUrl);
            if (publicIdWithExt == null) return;

            String publicId = publicIdWithExt.replaceAll("\\.[^/.]+$", "");
            String resourceType = inferResourceType(fileUrl);

            log.info("Deleting Cloudinary resource: {} (publicIdWithExt: {}, resource_type: {})", publicId, publicIdWithExt, resourceType);

            Map<?, ?> result = cloudinary.uploader().destroy(publicIdWithExt, ObjectUtils.asMap("resource_type", resourceType, "invalidate", true));
            if ("not_found".equals(result.get("result"))) {
                result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap("resource_type", resourceType, "invalidate", true));
            }

            if ("not_found".equals(result.get("result"))) {
                String altType = "raw".equals(resourceType) ? "image" : "raw";
                result = cloudinary.uploader().destroy(publicIdWithExt, ObjectUtils.asMap("resource_type", altType, "invalidate", true));
                if ("not_found".equals(result.get("result"))) {
                    result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap("resource_type", altType, "invalidate", true));
                }
            }

            log.info("Cloudinary delete result for {}: {}", fileUrl, result.get("result"));
        } catch (Exception e) {
            log.error("Failed to delete Cloudinary file {}: {}", fileUrl, e.getMessage());
        }
    }

    public String inferResourceType(String filenameOrUrl) {
        if (filenameOrUrl == null) return "image";
        String lower = filenameOrUrl.toLowerCase();
        if (lower.contains("/raw/")) return "raw";
        if (lower.contains("/video/")) return "video";
        if (lower.contains("/image/")) return "image";

        String ext = lower.contains(".") ?
                lower.substring(lower.lastIndexOf(".") + 1) : "";

        if (VIDEO_EXTENSIONS.contains(ext)) return "video";
        if (RAW_EXTENSIONS.contains(ext)) return "raw";
        return "image";
    }

    /**
     * Extract public_id from full Cloudinary URL
     */
    private String extractPublicId(String fileUrl) {
        try {
            int uploadIndex = fileUrl.indexOf("/upload/");
            if (uploadIndex == -1) return null;

            String pathAfterUpload = fileUrl.substring(uploadIndex + 8);
            if (pathAfterUpload.startsWith("v") && pathAfterUpload.contains("/")) {
                int firstSlash = pathAfterUpload.indexOf("/");
                pathAfterUpload = pathAfterUpload.substring(firstSlash + 1);
            }
            return pathAfterUpload;
        } catch (Exception e) {
            return null;
        }
    }
}
