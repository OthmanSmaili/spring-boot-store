package com.othmansmaili.store.products;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Slf4j
@Service
public class ImageStorageService {
    private final Path productsDir;

    public ImageStorageService(@Value("${store.uploads.dir}") String uploadsDir) throws IOException {
        this.productsDir = Path.of(uploadsDir, "products").toAbsolutePath().normalize();
        Files.createDirectories(productsDir);
    }

    // The type is decided from the file's leading bytes, never from its name or declared
    // content type, and the stored name is a fresh UUID. SVG is deliberately unsupported
    // because it can carry script.
    public String store(MultipartFile file) {
        try {
            byte[] header;
            try (var in = file.getInputStream()) {
                header = in.readNBytes(12);
            }
            var extension = detectExtension(header);
            if (extension == null) {
                throw new InvalidProductImageException("Only JPEG, PNG and WebP images are supported");
            }
            var filename = UUID.randomUUID() + "." + extension;
            try (var in = file.getInputStream()) {
                Files.copy(in, resolve(filename));
            }
            return filename;
        } catch (IOException e) {
            throw new UncheckedIOException("Could not store image", e);
        }
    }

    public void delete(String filename) {
        try {
            Files.deleteIfExists(resolve(filename));
        } catch (IOException | IllegalArgumentException e) {
            log.warn("Could not delete image file {}", filename, e);
        }
    }

    private Path resolve(String filename) {
        var path = productsDir.resolve(filename).normalize();
        if (!productsDir.equals(path.getParent())) {
            throw new IllegalArgumentException("Invalid image filename");
        }
        return path;
    }

    private static String detectExtension(byte[] h) {
        if (h.length >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (h.length >= 8 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G'
                && h[4] == 0x0D && h[5] == 0x0A && h[6] == 0x1A && h[7] == 0x0A) {
            return "png";
        }
        if (h.length >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P') {
            return "webp";
        }
        return null;
    }
}
