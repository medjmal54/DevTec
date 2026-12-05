package com.devtec.gestion_stages.dto;

public record CompteAdminResponse(
    Long id,
    String login,
    String role,
    String nom,
    String specialite,
    Long mentorId,
    Long agentRhId
) {}
