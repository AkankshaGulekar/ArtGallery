package com.paintingstore.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.paintingstore.entity.Painting;
import com.paintingstore.service.ImageStorageService;
import com.paintingstore.service.PaintingService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/paintings")
@RequiredArgsConstructor
public class AdminPaintingController {

    private final PaintingService paintingService;
    private final ImageStorageService imageStorageService;

    @PostMapping(path = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Painting uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        paintingService.getById(id);
        return paintingService.setImage(id, imageStorageService.store(file));
    }
}