package com.devtec.gestion_stages.dto;

import com.devtec.gestion_stages.entity.enums.StatutTache;

public record TacheResponse(
    Long id,
    String libelle,
    Long projetStageId,
    String titreProjet,
    Long candidatureId,
    Long parentTacheId,
    StatutTache statut
) {}