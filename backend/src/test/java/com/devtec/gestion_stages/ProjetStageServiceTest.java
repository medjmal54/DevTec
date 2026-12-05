package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.dto.ProjetStageRequest;
import com.devtec.gestion_stages.dto.ValidationProjetRequest;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import com.devtec.gestion_stages.repository.CompetenceProjetRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.service.ProjetStageService;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ProjetStageServiceTest {

    private ProjetStageRepository projetStageRepository;
    private MentorRepository mentorRepository;
    private ProjetStageService service;

    @BeforeEach
    void setUp() {
        projetStageRepository = mock(ProjetStageRepository.class);
        mentorRepository = mock(MentorRepository.class);
        service = new ProjetStageService(
            projetStageRepository,
            mentorRepository,
            mock(NiveauEtudesRepository.class),
            mock(CompetenceRepository.class),
            mock(CompetenceProjetRepository.class)
        );
    }

    @Test
    void mentorCreatedProjectStaysPendingWithoutDates() {
        Mentor mentor = new Mentor();
        mentor.setId(8L);
        when(mentorRepository.findByCompte_Login("mentor")).thenReturn(Optional.of(mentor));
        when(projetStageRepository.save(any(ProjetStage.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        service.createProjetStageForMentor(
            "mentor",
            new ProjetStageRequest("Project", "Objectives", 8L, List.of(), List.of())
        );

        var savedProject = org.mockito.ArgumentCaptor.forClass(ProjetStage.class);
        verify(projetStageRepository).save(savedProject.capture());
        assertEquals(StatutProjet.EnAttente, savedProject.getValue().getStatut());
        assertNull(savedProject.getValue().getDateDebut());
        assertNull(savedProject.getValue().getDateFin());
    }

    @Test
    void onlyValidatedProjectsAreReturnedForThePublicCatalogue() {
        when(projetStageRepository.findByStatutOrderByIdAsc(StatutProjet.Valide))
            .thenReturn(List.of());

        service.findValidated();

        verify(projetStageRepository).findByStatutOrderByIdAsc(StatutProjet.Valide);
    }

    @Test
    void hrValidationSetsDatesAndPublishesTheProject() {
        Mentor mentor = new Mentor();
        mentor.setId(8L);
        ProjetStage project = new ProjetStage();
        project.setId(12L);
        project.setTitre("Project");
        project.setMentor(mentor);
        when(projetStageRepository.findById(12L)).thenReturn(Optional.of(project));
        when(projetStageRepository.save(project)).thenReturn(project);
        LocalDate start = LocalDate.of(2027, 1, 1);
        LocalDate end = LocalDate.of(2027, 4, 1);

        var response = service.validateProjetStage(12L, new ValidationProjetRequest(start, end));

        assertEquals(StatutProjet.Valide, response.statut());
        assertEquals(start, response.dateDebut());
        assertEquals(end, response.dateFin());
    }

    @Test
    void hrCanRejectPendingProjectWithoutDeletingIt() {
        Mentor mentor = new Mentor();
        mentor.setId(8L);
        ProjetStage project = new ProjetStage();
        project.setId(12L);
        project.setTitre("Project");
        project.setMentor(mentor);
        when(projetStageRepository.findById(12L)).thenReturn(Optional.of(project));
        when(projetStageRepository.save(project)).thenReturn(project);

        var response = service.cancelProjetStage(12L);

        assertEquals(StatutProjet.Refusee, response.statut());
        verify(projetStageRepository).save(project);
    }

    @Test
    void rejectedProjectCannotBeValidatedLater() {
        ProjetStage project = new ProjetStage();
        project.setId(12L);
        project.setStatut(StatutProjet.Refusee);
        when(projetStageRepository.findById(12L)).thenReturn(Optional.of(project));

        assertThrows(
            BusinessException.class,
            () -> service.validateProjetStage(
                12L,
                new ValidationProjetRequest(LocalDate.of(2027, 1, 1), LocalDate.of(2027, 4, 1))
            )
        );
    }
}
