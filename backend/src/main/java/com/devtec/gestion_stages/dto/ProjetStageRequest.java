package com.devtec.gestion_stages.dto;

import java.util.List;

public record ProjetStageRequest(
    String titre,
    String objectifs,
    Long mentorId,
    List<Long> niveauxEtudesIds,
    List<CompetenceProjetItem> competencesProjet
) {
    public record CompetenceProjetItem(
        Long competenceId,
        Double poids
    ) {}
}