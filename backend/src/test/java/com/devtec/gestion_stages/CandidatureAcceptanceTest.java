package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.service.CandidatureService;
import com.devtec.gestion_stages.service.ConventionStageService;
import java.time.Clock;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class CandidatureAcceptanceTest {

    @Test
    void acceptingCandidateAutomaticallyCreatesTheirConvention() {
        CandidatureRepository candidatureRepository = mock(CandidatureRepository.class);
        ConventionStageService conventionStageService = mock(ConventionStageService.class);
        CandidatureService service = new CandidatureService(
            candidatureRepository,
            conventionStageService,
            mock(ProjetStageRepository.class),
            mock(NiveauEtudesRepository.class),
            mock(CompetenceRepository.class),
            Clock.systemDefaultZone()
        );
        Candidature candidature = new Candidature();
        candidature.setId(5L);
        candidature.setNomCandidat("Candidate Name");
        candidature.setEmail("candidate@example.test");
        candidature.setStatut(StatutCandidature.EnAttente);
        candidature.setProjetStage(new ProjetStage());
        candidature.getProjetStage().setId(2L);
        candidature.getProjetStage().setTitre("Internship Project");
        NiveauEtudes niveau = new NiveauEtudes();
        niveau.setId(1L);
        candidature.setNiveauEtudes(niveau);
        when(candidatureRepository.findById(5L)).thenReturn(Optional.of(candidature));
        when(candidatureRepository.save(candidature)).thenReturn(candidature);

        var response = service.accepterCandidature(5L);

        assertEquals(StatutCandidature.Acceptee, response.statut());
        verify(conventionStageService).createForAcceptedCandidature(candidature);
    }
}
