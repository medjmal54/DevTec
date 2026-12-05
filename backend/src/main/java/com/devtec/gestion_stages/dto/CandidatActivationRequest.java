package com.devtec.gestion_stages.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CandidatActivationRequest(
    @NotBlank String token,
    @NotBlank @Size(min = 10, max = 100) String password
) {}
