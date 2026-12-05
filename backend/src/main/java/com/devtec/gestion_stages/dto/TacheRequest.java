package com.devtec.gestion_stages.dto;

import jakarta.validation.constraints.NotBlank;

public record TacheRequest(
    @NotBlank
    String libelle,
    Long parentTacheId
) {}