package com.devtec.gestion_stages.dto;

import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import java.time.LocalDate;
import java.util.List;

public record CandidatureResponse(
    Long id,
    String nomCandidat,
    String email,
    LocalDate dateCandidature,
    StatutCandidature statut,
    Long projetStageId,
    String titreProjet,
    Long niveauEtudesId,
    List<Long> competenceIds,
    Double score,
    Double poidsCorrespondance,
    Double poidsTotal,
    List<CompetenceCompareeResponse> competencesComparees
) {
    public record CompetenceCompareeResponse(
        Long competenceId,
        String libelle,
        Double poids,
        boolean possedee
    ) {}
}