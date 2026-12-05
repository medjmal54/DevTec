package com.devtec.gestion_stages.dto;

public record DecisionCandidatureResponse(
    CandidatureResponse candidature,
    String notificationStatus,
    String message
) {}
