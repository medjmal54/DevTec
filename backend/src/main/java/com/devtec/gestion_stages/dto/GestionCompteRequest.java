package com.devtec.gestion_stages.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GestionCompteRequest(
    @NotBlank @Email String login,
    @Size(min = 8, message = "Password must contain at least 8 characters")
    String mdp,
    @NotBlank String role,
    @NotBlank String nom,
    String specialite
) {}
