package com.devtec.gestion_stages.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record ConventionStageRequest(
    @NotBlank String numero,
    LocalDate dateCreation,
    @NotNull Long candidatureId
) {}
