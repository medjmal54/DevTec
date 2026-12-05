package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.ConventionStage;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.ConventionStageRepository;
import com.devtec.gestion_stages.service.ConventionStageService;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ConventionStageServiceTest {

    private ConventionStageRepository conventionRepository;
    private CandidatureRepository candidatureRepository;
    private ConventionStageService service;

    @BeforeEach
    void setUp() {
        conventionRepository = mock(ConventionStageRepository.class);
        candidatureRepository = mock(CandidatureRepository.class);
        service = new ConventionStageService(conventionRepository, candidatureRepository);
    }

    @Test
    void createsNumberedConventionForAcceptedCandidate() {
        Candidature candidature = candidature(StatutCandidature.Acceptee);
        when(conventionRepository.findByCandidature_Id(3L)).thenReturn(Optional.empty());
        when(conventionRepository.countByNumeroEndingWith("-6-2027")).thenReturn(2L);
        when(conventionRepository.save(any(ConventionStage.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        ConventionStage convention = service.createForAcceptedCandidature(candidature);

        assertEquals("03-6-2027", convention.getNumero());
        assertEquals(candidature, convention.getCandidature());
    }

    @Test
    void reusesConventionWhenCandidateWasAlreadyProcessed() {
        Candidature candidature = candidature(StatutCandidature.Acceptee);
        ConventionStage existing = new ConventionStage();
        existing.setCandidature(candidature);
        when(conventionRepository.findByCandidature_Id(3L)).thenReturn(Optional.of(existing));

        assertEquals(existing, service.createForAcceptedCandidature(candidature));
    }

    @Test
    void doesNotCreateConventionForUnacceptedCandidate() {
        assertThrows(
            BusinessException.class,
            () -> service.createForAcceptedCandidature(candidature(StatutCandidature.EnAttente))
        );
    }

    @Test
    void createsMissingConventionsForPreviouslyAcceptedCandidatesWhenListing() {
        Candidature candidature = candidature(StatutCandidature.Acceptee);
        when(candidatureRepository.findByStatutAndConventionStageIsNull(StatutCandidature.Acceptee))
            .thenReturn(java.util.List.of(candidature));
        when(conventionRepository.findByCandidature_Id(3L)).thenReturn(Optional.empty());
        when(conventionRepository.countByNumeroEndingWith("-6-2027")).thenReturn(0L);
        when(conventionRepository.save(any(ConventionStage.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));
        when(conventionRepository.findAll()).thenReturn(java.util.List.of());

        service.findAll();

        verify(conventionRepository).save(any(ConventionStage.class));
    }

    private Candidature candidature(StatutCandidature status) {
        ProjetStage project = new ProjetStage();
        project.setTitre("Internship Project");
        project.setDateDebut(java.time.LocalDate.of(2027, 6, 1));

        Candidature candidature = new Candidature();
        candidature.setId(3L);
        candidature.setNomCandidat("Candidate Name");
        candidature.setEmail("candidate@example.test");
        candidature.setStatut(status);
        candidature.setProjetStage(project);
        return candidature;
    }
}
