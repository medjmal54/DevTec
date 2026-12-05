package com.devtec.gestion_stages.dto;

import java.time.LocalDate;

public record ValidationProjetRequest(
    LocalDate dateDebut,
    LocalDate dateFin
) {}
