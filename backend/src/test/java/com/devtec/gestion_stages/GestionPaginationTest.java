package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.entity.Compte;
import com.devtec.gestion_stages.entity.Competence;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.repository.AgentRHRepository;
import com.devtec.gestion_stages.repository.CompteRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.service.CompteService;
import com.devtec.gestion_stages.service.CompetenceService;
import com.devtec.gestion_stages.service.MentorService;
import com.devtec.gestion_stages.service.NiveauEtudesService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

class GestionPaginationTest {

    private CompetenceRepository competenceRepository;
    private NiveauEtudesRepository niveauEtudesRepository;
    private MentorRepository mentorRepository;
    private CompteRepository compteRepository;
    private CompetenceService competenceService;
    private NiveauEtudesService niveauEtudesService;
    private MentorService mentorService;
    private CompteService compteService;

    @BeforeEach
    void setUp() {
        competenceRepository = mock(CompetenceRepository.class);
        niveauEtudesRepository = mock(NiveauEtudesRepository.class);
        mentorRepository = mock(MentorRepository.class);
        compteRepository = mock(CompteRepository.class);
        competenceService = new CompetenceService(competenceRepository);
        niveauEtudesService = new NiveauEtudesService(niveauEtudesRepository);
        mentorService = new MentorService(mentorRepository);
        compteService = new CompteService(
            compteRepository,
            mock(MentorRepository.class),
            mock(AgentRHRepository.class),
            mock(org.springframework.security.crypto.password.PasswordEncoder.class),
            mock(ProjetStageRepository.class)
        );
    }

    @Test
    void competencePageReturnsServerPageMetadataAndSearchesByName() {
        Competence competence = new Competence();
        competence.setId(7L);
        competence.setLibelle("Java");
        when(competenceRepository.findByLibelleContainingIgnoreCase(eq("java"), any()))
            .thenReturn(new PageImpl<>(List.of(competence), PageRequest.of(1, 5), 6));

        var result = competenceService.findPage(1, " java ");

        assertEquals(6, result.totalElements());
        assertEquals(2, result.totalPages());
        assertEquals(1, result.number());
        assertEquals("Java", result.content().get(0).libelle());
    }

    @Test
    void niveauPageReturnsMatchingPage() {
        NiveauEtudes niveau = new NiveauEtudes();
        niveau.setId(3L);
        niveau.setNiveau("Licence");
        when(niveauEtudesRepository.findByNiveauContainingIgnoreCase(eq("licence"), any()))
            .thenReturn(new PageImpl<>(List.of(niveau), PageRequest.of(0, 5), 1));

        var result = niveauEtudesService.findPage(0, " licence ");

        assertEquals(1, result.totalElements());
        assertEquals("Licence", result.content().get(0).niveau());
    }

    @Test
    void mentorPageSearchesNameAndSpecialty() {
        Mentor mentor = new Mentor();
        mentor.setId(4L);
        mentor.setNom("Alex Mentor");
        mentor.setSpecialite("Java");
        when(mentorRepository.findByNomContainingIgnoreCaseOrSpecialiteContainingIgnoreCase(
            eq("java"), eq("java"), any()))
            .thenReturn(new PageImpl<>(List.of(mentor), PageRequest.of(0, 5), 1));

        var result = mentorService.findPage(0, " java ");

        assertEquals(1, result.totalElements());
        assertEquals("Alex Mentor", result.content().get(0).nom());
        verify(mentorRepository).findByNomContainingIgnoreCaseOrSpecialiteContainingIgnoreCase(
            eq("java"), eq("java"), any());
    }

    @Test
    void accountPageSearchesNamesAndReturnsPageMetadata() {
        Mentor mentor = new Mentor();
        mentor.setId(5L);
        mentor.setNom("Casey Mentor");
        Compte compte = new Compte();
        compte.setId(9L);
        compte.setLogin("casey@example.test");
        compte.setMentor(mentor);
        when(compteRepository.findManagedPage(eq("%casey%"), any()))
            .thenReturn(new PageImpl<>(List.of(compte), PageRequest.of(0, 5), 1));

        var result = compteService.findManagedPage(0, " Casey ");

        assertEquals(1, result.totalElements());
        assertEquals("MENTOR", result.content().get(0).role());
        assertEquals("Casey Mentor", result.content().get(0).nom());
    }
}
