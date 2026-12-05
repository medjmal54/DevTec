package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.dto.CandidatureRequest;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.Competence;
import com.devtec.gestion_stages.entity.CompetenceProjet;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.service.CandidatureService;
import com.devtec.gestion_stages.service.ConventionStageService;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class CandidatureScoringTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 6, 15);
    private static final Clock CLOCK = Clock.fixed(
        TODAY.atStartOfDay(ZoneId.systemDefault()).toInstant(),
        ZoneId.systemDefault()
    );

    private CandidatureRepository candidatureRepository;
    private ConventionStageService conventionStageService;
    private ProjetStageRepository projetStageRepository;
    private NiveauEtudesRepository niveauEtudesRepository;
    private CompetenceRepository competenceRepository;
    private CandidatureService service;

    @BeforeEach
    void setUp() {
        candidatureRepository = mock(CandidatureRepository.class);
        conventionStageService = mock(ConventionStageService.class);
        projetStageRepository = mock(ProjetStageRepository.class);
        niveauEtudesRepository = mock(NiveauEtudesRepository.class);
        competenceRepository = mock(CompetenceRepository.class);
        service = new CandidatureService(
            candidatureRepository,
            conventionStageService,
            projetStageRepository,
            niveauEtudesRepository,
            competenceRepository,
            CLOCK
        );
        when(candidatureRepository.save(any(Candidature.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void acceptsApplicationWhenScoreReachesThreshold() {
        stubProjectWithRequiredCompetence(10L);
        stubCompetence(10L);
        stubNiveau();

        var response = service.createCandidature(request(10L));

        assertEquals(StatutCandidature.Acceptee, response.statut());
        verify(conventionStageService).createForAcceptedCandidature(any(Candidature.class));
    }

    @Test
    void refusesApplicationWhenScoreIsBelowThreshold() {
        stubProjectWithRequiredCompetence(10L);
        stubCompetence(10L);
        stubCompetence(11L);
        stubNiveau();

        var response = service.createCandidature(request(11L));

        assertEquals(StatutCandidature.Refusee, response.statut());
        verify(conventionStageService, never()).createForAcceptedCandidature(any(Candidature.class));
    }

    private void stubProjectWithRequiredCompetence(Long requiredCompetenceId) {
        Competence requiredCompetence = competence(requiredCompetenceId);
        CompetenceProjet competenceProjet = new CompetenceProjet();
        competenceProjet.setPoids(1.0);
        competenceProjet.setCompetence(requiredCompetence);

        ProjetStage project = new ProjetStage();
        project.setId(2L);
        project.setTitre("Project");
        project.setStatut(StatutProjet.Valide);
        project.setDateFin(TODAY.plusDays(5));
        project.setCompetencesProjet(List.of(competenceProjet));
        when(projetStageRepository.findById(2L)).thenReturn(Optional.of(project));
    }

    private void stubCompetence(Long id) {
        when(competenceRepository.findById(id)).thenReturn(Optional.of(competence(id)));
    }

    private void stubNiveau() {
        NiveauEtudes niveau = new NiveauEtudes();
        niveau.setId(1L);
        when(niveauEtudesRepository.findById(1L)).thenReturn(Optional.of(niveau));
    }

    private Competence competence(Long id) {
        Competence competence = new Competence();
        competence.setId(id);
        competence.setLibelle("Competence " + id);
        return competence;
    }

    private CandidatureRequest request(Long competenceId) {
        return new CandidatureRequest(
            "Candidate",
            "candidate@example.test",
            TODAY,
            null,
            2L,
            1L,
            List.of(competenceId)
        );
    }
}
