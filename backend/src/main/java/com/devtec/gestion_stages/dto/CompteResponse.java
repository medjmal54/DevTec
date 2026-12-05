package com.devtec.gestion_stages.dto;

public record CompteResponse(
    Long id,
    String login,
    String role,
    Long mentorId,
    Long agentRhId,
    Long candidatId
) {}