package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.dto.CandidatureRequest;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import com.devtec.gestion_stages.exception.BusinessException;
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

class CandidatureDeadlineTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 6, 15);
    private static final Clock CLOCK = Clock.fixed(
        TODAY.atStartOfDay(ZoneId.systemDefault()).toInstant(),
        ZoneId.systemDefault()
    );

    private CandidatureRepository candidatureRepository;
    private ProjetStageRepository projetStageRepository;
    private NiveauEtudesRepository niveauEtudesRepository;
    private CandidatureService service;

    @BeforeEach
    void setUp() {
        candidatureRepository = mock(CandidatureRepository.class);
        projetStageRepository = mock(ProjetStageRepository.class);
        niveauEtudesRepository = mock(NiveauEtudesRepository.class);
        service = new CandidatureService(
            candidatureRepository,
            mock(ConventionStageService.class),
            projetStageRepository,
            niveauEtudesRepository,
            mock(CompetenceRepository.class),
            CLOCK
        );
    }

    @Test
    void rejectsApplicationAfterProjectEndDate() {
        ProjetStage project = validatedProject(TODAY.minusDays(5));
        when(projetStageRepository.findById(2L)).thenReturn(Optional.of(project));

        BusinessException error = assertThrows(
            BusinessException.class,
            () -> service.createCandidature(request(2L))
        );

        assertEquals("This project is no longer accepting applications", error.getMessage());
    }

    @Test
    void rejectsApplicationWhenProjectMarkedClosed() {
        ProjetStage project = validatedProject(TODAY.plusDays(5));
        project.setCandidaturesOuvertes(false);
        when(projetStageRepository.findById(2L)).thenReturn(Optional.of(project));

        assertThrows(BusinessException.class, () -> service.createCandidature(request(2L)));
    }

    @Test
    void acceptsApplicationOnProjectEndDateAndScoresItAutomatically() {
        ProjetStage project = validatedProject(TODAY);
        when(projetStageRepository.findById(2L)).thenReturn(Optional.of(project));
        NiveauEtudes niveau = new NiveauEtudes();
        niveau.setId(1L);
        when(niveauEtudesRepository.findById(1L)).thenReturn(Optional.of(niveau));
        when(candidatureRepository.save(any(Candidature.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.createCandidature(request(2L));

        assertEquals(StatutCandidature.Refusee, response.statut());
    }

    private ProjetStage validatedProject(LocalDate dateFin) {
        ProjetStage project = new ProjetStage();
        project.setId(2L);
        project.setTitre("Project");
        project.setStatut(StatutProjet.Valide);
        project.setDateFin(dateFin);
        return project;
    }

    private CandidatureRequest request(Long projetStageId) {
        return new CandidatureRequest(
            "Candidate",
            "candidate@example.test",
            TODAY,
            null,
            projetStageId,
            1L,
            List.of()
        );
    }
}
