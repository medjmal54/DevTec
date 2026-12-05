package com.devtec.gestion_stages.dto;

import java.util.List;

public record PaginationResponse<T>(
    List<T> content,
    long totalElements,
    int totalPages,
    int number,
    int size
) {}
