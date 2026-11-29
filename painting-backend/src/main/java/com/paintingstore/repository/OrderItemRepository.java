package com.paintingstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.paintingstore.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    boolean existsByPaintingId(Long paintingId);
}