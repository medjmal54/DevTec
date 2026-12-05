package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.ProjetStageRequest;
import com.devtec.gestion_stages.dto.ProjetStageResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.dto.ValidationProjetRequest;
import com.devtec.gestion_stages.entity.Competence;
import com.devtec.gestion_stages.entity.CompetenceProjet;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.CompetenceProjetRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class ProjetStageService {

    private final ProjetStageRepository projetStageRepository;
    private final MentorRepository mentorRepository;
    private final NiveauEtudesRepository niveauEtudesRepository;
    private final CompetenceRepository competenceRepository;

    public ProjetStageService(ProjetStageRepository projetStageRepository,
                               MentorRepository mentorRepository,
                               NiveauEtudesRepository niveauEtudesRepository,
                               CompetenceRepository competenceRepository,
                               CompetenceProjetRepository competenceProjetRepository) {
        this.projetStageRepository = projetStageRepository;
        this.mentorRepository = mentorRepository;
        this.niveauEtudesRepository = niveauEtudesRepository;
        this.competenceRepository = competenceRepository;
    }

    public ProjetStageResponse createProjetStageForMentor(String login, ProjetStageRequest request) {
        log.info("Creating Projet Stage: {}", request.titre());
        Mentor mentor = mentorRepository.findByCompte_Login(login)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found for account: " + login));

        ProjetStage projetStage = new ProjetStage();
        projetStage.setTitre(request.titre());
        projetStage.setObjectifs(request.objectifs());
        projetStage.setMentor(mentor);
        projetStage.setStatut(StatutProjet.EnAttente);
        applyDetails(projetStage, request);

        ProjetStage saved = projetStageRepository.save(projetStage);
        log.info("Projet Stage created with id: {} in EnAttente state", saved.getId());
        return toResponse(saved);
    }

    private void applyDetails(ProjetStage projetStage, ProjetStageRequest request) {
        List<NiveauEtudes> niveauxEtudes = new ArrayList<>();
        for (Long niveauId : request.niveauxEtudesIds()) {
            NiveauEtudes niveau = niveauEtudesRepository.findById(niveauId)
                .orElseThrow(() -> new ResourceNotFoundException("Niveau Etudes not found with id: " + niveauId));
            niveauxEtudes.add(niveau);
        }
        projetStage.setNiveauxEtudes(niveauxEtudes);

        projetStage.getCompetencesProjet().clear();
        for (ProjetStageRequest.CompetenceProjetItem item : request.competencesProjet()) {
            Competence competence = competenceRepository.findById(item.competenceId())
                .orElseThrow(() -> new ResourceNotFoundException("Competence not found with id: " + item.competenceId()));

            CompetenceProjet cp = new CompetenceProjet();
            cp.setPoids(item.poids());
            cp.setProjetStage(projetStage);
            cp.setCompetence(competence);
            projetStage.getCompetencesProjet().add(cp);
        }
    }

    @Transactional(readOnly = true)
    public List<ProjetStageResponse> findAll() {
        log.debug("Finding all Projet Stages");
        return projetStageRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProjetStageResponse> findValidated() {
        log.debug("Finding validated Projet Stages");
        return projetStageRepository.findByStatutOrderByIdAsc(StatutProjet.Valide).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<ProjetStageResponse> findPage(
            int page, String search, String period, String mentorLogin) {
        if (!List.of("all", "active", "finished").contains(period)) {
            throw new IllegalArgumentException("Unsupported project period filter: " + period);
        }
        Page<ProjetStage> projects = projetStageRepository.findPage(
            search.trim(), mentorLogin, period, LocalDate.now(),
            PageRequest.of(page, 5, Sort.by(Sort.Direction.ASC, "id")));
        return new PaginationResponse<>(
            projects.getContent().stream().map(this::toResponse).collect(Collectors.toList()),
            projects.getTotalElements(),
            projects.getTotalPages(),
            projects.getNumber(),
            projects.getSize()
        );
    }

    @Transactional(readOnly = true)
    public Optional<ProjetStageResponse> findById(Long id) {
        log.debug("Finding Projet Stage by id: {}", id);
        return projetStageRepository.findById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<ProjetStageResponse> findByMentorId(Long mentorId) {
        log.debug("Finding Projet Stages by mentorId: {}", mentorId);
        return projetStageRepository.findByMentorId(mentorId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProjetStageResponse> findByMentorLogin(String login) {
        log.debug("Finding Projet Stages for mentor login: {}", login);
        return projetStageRepository.findByMentorCompteLogin(login).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public ProjetStageResponse updateProjetStageForMentor(String login, Long id, ProjetStageRequest request) {
        log.info("Updating Projet Stage with id: {}", id);
        Mentor mentor = mentorRepository.findByCompte_Login(login)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found for account: " + login));
        ProjetStage projetStage = projetStageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + id));
        if (!projetStage.getMentor().getId().equals(mentor.getId())) {
            throw new AccessDeniedException("Mentors can only update their own projects");
        }

        projetStage.setTitre(request.titre());
        projetStage.setObjectifs(request.objectifs());
        applyDetails(projetStage, request);

        ProjetStage saved = projetStageRepository.save(projetStage);
        log.info("Projet Stage updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    public ProjetStageResponse validateProjetStage(Long id, ValidationProjetRequest request) {
        log.info("Validating Projet Stage with id: {}", id);
        if (request.dateDebut() == null || request.dateFin() == null) {
            throw new BusinessException("Start and end dates are required to validate a project");
        }
        if (request.dateFin().isBefore(request.dateDebut())) {
            throw new BusinessException("End date must be on or after start date");
        }

        ProjetStage projetStage = projetStageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + id));
        if (projetStage.getStatut() == StatutProjet.Refusee) {
            throw new BusinessException("A rejected project cannot be validated");
        }

        projetStage.setDateDebut(request.dateDebut());
        projetStage.setDateFin(request.dateFin());
        projetStage.setStatut(StatutProjet.Valide);

        ProjetStage saved = projetStageRepository.save(projetStage);
        log.info("Projet Stage validated with id: {}", saved.getId());
        return toResponse(saved);
    }

    public ProjetStageResponse cancelProjetStage(Long id) {
        ProjetStage projetStage = projetStageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + id));
        if (projetStage.getStatut() != StatutProjet.EnAttente) {
            throw new BusinessException("Only pending projects can be rejected");
        }

        projetStage.setStatut(StatutProjet.Refusee);
        ProjetStage saved = projetStageRepository.save(projetStage);
        log.info("Projet Stage rejected with id: {}", saved.getId());
        return toResponse(saved);
    }

    private ProjetStageResponse toResponse(ProjetStage projetStage) {
        List<Long> niveauxEtudesIds = projetStage.getNiveauxEtudes().stream()
            .map(NiveauEtudes::getId)
            .collect(Collectors.toList());
        List<ProjetStageResponse.CompetenceProjetResponse> competencesProjet =
            projetStage.getCompetencesProjet().stream()
                .map(competenceProjet -> new ProjetStageResponse.CompetenceProjetResponse(
                    competenceProjet.getId(),
                    competenceProjet.getCompetence().getId(),
                    competenceProjet.getPoids()))
                .collect(Collectors.toList());

        return new ProjetStageResponse(
            projetStage.getId(),
            projetStage.getTitre(),
            projetStage.getDateDebut(),
            projetStage.getDateFin(),
            projetStage.getObjectifs(),
            projetStage.getStatut(),
            projetStage.getMentor().getId(),
            niveauxEtudesIds,
            competencesProjet
        );
    }

    public void deleteProjetStage(Long id) {
        log.info("Deleting Projet Stage with id: {}", id);
        ProjetStage projetStage = projetStageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + id));
        projetStageRepository.delete(projetStage);
    }

    public void deleteProjetStageForMentor(String login, Long id) {
        Mentor mentor = mentorRepository.findByCompte_Login(login)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found for account: " + login));
        ProjetStage projet = projetStageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + id));
        if (!projet.getMentor().getId().equals(mentor.getId())) {
            throw new AccessDeniedException("Mentors can only delete their own projects");
        }
        projetStageRepository.delete(projet);
    }
}