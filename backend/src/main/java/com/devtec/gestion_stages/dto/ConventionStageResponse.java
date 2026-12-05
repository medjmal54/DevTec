package com.devtec.gestion_stages.dto;

import java.time.LocalDate;

public record ConventionStageResponse(
    Long id,
    String numero,
    LocalDate dateCreation,
    Long candidatureId,
    String nomCandidat,
    String emailCandidat,
    String titreProjet
) {}
