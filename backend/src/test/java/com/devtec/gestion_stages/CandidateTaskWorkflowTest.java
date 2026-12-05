package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;

import com.devtec.gestion_stages.dto.CandidatActivationRequest;
import com.devtec.gestion_stages.entity.CandidatCompte;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.Tache;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.entity.enums.StatutTache;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.CandidatCompteRepository;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.repository.TacheRepository;
import com.devtec.gestion_stages.service.CandidatCompteService;
import com.devtec.gestion_stages.service.TacheService;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

class CandidateTaskWorkflowTest {

    private CandidatCompteRepository candidateRepository;
    private CandidatureRepository candidatureRepository;
    private TacheRepository taskRepository;
    private MentorRepository mentorRepository;
    private ProjetStageRepository projectRepository;
    private TacheService taskService;

    @BeforeEach
    void setUp() {
        candidateRepository = mock(CandidatCompteRepository.class);
        candidatureRepository = mock(CandidatureRepository.class);
        taskRepository = mock(TacheRepository.class);
        mentorRepository = mock(MentorRepository.class);
        projectRepository = mock(ProjetStageRepository.class);
        taskService = new TacheService(
            taskRepository,
            projectRepository,
            mentorRepository,
            candidatureRepository,
            candidateRepository
        );
    }

    @Test
    void activationInvitationUsesShortLivedOpaqueTokenAndLinksAcceptedApplication() {
        Candidature candidature = acceptedCandidature();
        when(candidatureRepository.findById(7L)).thenReturn(Optional.of(candidature));
        when(candidateRepository.findByEmailIgnoreCase("candidate@example.test")).thenReturn(Optional.empty());
        when(candidateRepository.save(any(CandidatCompte.class))).thenAnswer(invocation -> {
            CandidatCompte saved = invocation.getArgument(0);
            saved.setId(3L);
            return saved;
        });
        when(candidatureRepository.save(candidature)).thenReturn(candidature);

        var invitation = new CandidatCompteService(
            candidateRepository,
            candidatureRepository,
            mock(PasswordEncoder.class),
            "http://localhost:5173"
        ).prepareActivation(7L);

        assertEquals("candidate@example.test", invitation.email());
        assertTrue(invitation.activationUrl().startsWith("http://localhost:5173/activate-candidate?token="));
        assertEquals("candidate@example.test", candidature.getCandidatCompte().getEmail());
        verify(candidatureRepository).save(candidature);
    }

    @Test
    void acceptedApplicationLinksToAnAlreadyActivatedCandidateAccount() {
        Candidature candidature = acceptedCandidature();
        CandidatCompte candidate = new CandidatCompte();
        candidate.setEmail("candidate@example.test");
        candidate.setMotDePasse("encoded-password");
        when(candidatureRepository.findById(7L)).thenReturn(Optional.of(candidature));
        when(candidateRepository.findByEmailIgnoreCase("candidate@example.test")).thenReturn(Optional.of(candidate));
        when(candidateRepository.save(candidate)).thenReturn(candidate);
        when(candidatureRepository.save(candidature)).thenReturn(candidature);

        var invitation = new CandidatCompteService(
            candidateRepository,
            candidatureRepository,
            mock(PasswordEncoder.class),
            "http://localhost:5173"
        ).prepareActivation(7L);

        assertEquals(null, invitation);
        assertEquals(candidate, candidature.getCandidatCompte());
        verify(candidatureRepository).save(candidature);
    }

    @Test
    void activationStoresEncodedPasswordAndConsumesToken() {
        CandidatCompte candidate = new CandidatCompte();
        candidate.setEmail("candidate@example.test");
        candidate.setActivationTokenExpiresAt(Instant.now().plusSeconds(600));
        CandidatCompteRepository repository = mock(CandidatCompteRepository.class);
        when(repository.findByActivationTokenHash(anyString())).thenReturn(Optional.of(candidate));
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode("a-strong-password")).thenReturn("encoded-password");

        new CandidatCompteService(repository, candidatureRepository, encoder, "http://localhost:5173")
            .activate(new CandidatActivationRequest("activation-token", "a-strong-password"));

        assertEquals("encoded-password", candidate.getMotDePasse());
        org.junit.jupiter.api.Assertions.assertNull(candidate.getActivationTokenHash());
        org.junit.jupiter.api.Assertions.assertNull(candidate.getActivationTokenExpiresAt());
    }

    @Test
    void candidateCanUpdateOnlyTheirOwnAcceptedApplicationTask() {
        CandidatCompte candidate = new CandidatCompte();
        candidate.setId(3L);
        candidate.setEmail("candidate@example.test");
        Candidature candidature = acceptedCandidature();
        candidature.setCandidatCompte(candidate);
        ProjetStage project = candidature.getProjetStage();
        Tache task = new Tache();
        task.setId(10L);
        task.setLibelle("Prepare prototype");
        task.setProjetStage(project);
        task.setCandidature(candidature);
        when(taskRepository.findById(10L)).thenReturn(Optional.of(task));
        when(taskRepository.save(task)).thenReturn(task);

        var updated = taskService.updateTaskStatusForCandidate("candidate@example.test", 10L, StatutTache.EN_COURS);

        assertEquals(StatutTache.EN_COURS, updated.statut());
        assertThrows(
            ResourceNotFoundException.class,
            () -> taskService.updateTaskStatusForCandidate("other@example.test", 10L, StatutTache.TERMINEE)
        );
    }

    @Test
    void mentorCanManageOnlyAcceptedCandidatesOnTheirOwnProjects() {
        Candidature candidature = acceptedCandidature();
        Mentor mentor = new Mentor();
        mentor.setId(4L);
        when(candidatureRepository.findById(7L)).thenReturn(Optional.of(candidature));
        when(mentorRepository.findByCompte_Login("mentor@example.test")).thenReturn(Optional.of(mentor));
        when(projectRepository.findById(2L)).thenReturn(Optional.of(candidature.getProjetStage()));

        assertThrows(
            org.springframework.security.access.AccessDeniedException.class,
            () -> taskService.findCandidateTasksForMentor("mentor@example.test", 7L)
        );
    }

    private Candidature acceptedCandidature() {
        Candidature candidature = new Candidature();
        candidature.setId(7L);
        candidature.setEmail("candidate@example.test");
        candidature.setNomCandidat("Candidate");
        candidature.setStatut(StatutCandidature.Acceptee);
        ProjetStage project = new ProjetStage();
        project.setId(2L);
        project.setTitre("Internship project");
        Mentor mentor = new Mentor();
        mentor.setId(8L);
        project.setMentor(mentor);
        candidature.setProjetStage(project);
        return candidature;
    }
}
