package com.paintingstore.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ImageStorageService {

    private static final Map<String, String> TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");

    private final Path directory;

    public ImageStorageService(@Value("${app.upload-dir}") String uploadDir) throws IOException {
        this.directory = Path.of(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(directory);
    }

    public String store(MultipartFile file) {
        String extension = TYPES.get(file.getContentType());
        if (file.isEmpty() || extension == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Upload a JPG, PNG or WebP image");
        }
        String name = UUID.randomUUID() + extension;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, directory.resolve(name));
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Could not save the image");
        }
        return "/uploads/" + name;
    }
}