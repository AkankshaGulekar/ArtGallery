package com.paintingstore.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.paintingstore.dto.PaintingRequest;
import com.paintingstore.entity.Painting;
import com.paintingstore.repository.CartItemRepository;
import com.paintingstore.repository.OrderItemRepository;
import com.paintingstore.repository.PaintingRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaintingService {

    private final PaintingRepository paintingRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;

    public List<Painting> getAll(String search, String category) {
        return paintingRepository.filter(blankToNull(search), blankToNull(category));
    }

    public Painting getById(Long id) {
        return paintingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Painting not found"));
    }

    public Painting create(PaintingRequest request) {
        Painting painting = new Painting();
        apply(painting, request);
        return paintingRepository.save(painting);
    }

    public Painting update(Long id, PaintingRequest request) {
        Painting painting = getById(id);
        apply(painting, request);
        return paintingRepository.save(painting);
    }

    public Painting setImage(Long id, String imageUrl) {
        Painting painting = getById(id);
        painting.setImageUrl(imageUrl);
        return paintingRepository.save(painting);
    }

    @Transactional
    public void delete(Long id) {
        Painting painting = getById(id);
        if (orderItemRepository.existsByPaintingId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This painting has orders and cannot be deleted. Mark it unavailable instead.");
        }
        cartItemRepository.deleteByPaintingId(id);
        paintingRepository.delete(painting);
    }

    private void apply(Painting painting, PaintingRequest request) {
        painting.setTitle(request.title().trim());
        painting.setDescription(request.description());
        painting.setPrice(request.price());
        painting.setCategory(request.category());
        if (request.imageUrl() != null) {
            painting.setImageUrl(request.imageUrl());
        }
        painting.setAvailable(request.available() == null || request.available());
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}