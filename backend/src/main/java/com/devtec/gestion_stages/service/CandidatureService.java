package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CandidatureRequest;
import com.devtec.gestion_stages.dto.CandidatureResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.dto.CandidatureResponse.CompetenceCompareeResponse;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.Competence;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class CandidatureService {

    private static final double SCORE_ACCEPTANCE_THRESHOLD = 50.0;

    private final CandidatureRepository candidatureRepository;
    private final ConventionStageService conventionStageService;
    private final ProjetStageRepository projetStageRepository;
    private final NiveauEtudesRepository niveauEtudesRepository;
    private final CompetenceRepository competenceRepository;
    private final Clock clock;

    public CandidatureService(CandidatureRepository candidatureRepository,
                               ConventionStageService conventionStageService,
                               ProjetStageRepository projetStageRepository,
                               NiveauEtudesRepository niveauEtudesRepository,
                               CompetenceRepository competenceRepository,
                               Clock clock) {
        this.candidatureRepository = candidatureRepository;
        this.conventionStageService = conventionStageService;
        this.projetStageRepository = projetStageRepository;
        this.niveauEtudesRepository = niveauEtudesRepository;
        this.competenceRepository = competenceRepository;
        this.clock = clock;
    }

    public CandidatureResponse createCandidature(CandidatureRequest request) {
        log.info("Creating Candidature for: {}", request.nomCandidat());
        ProjetStage projetStage = projetStageRepository.findById(request.projetStageId())
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + request.projetStageId()));
        if (projetStage.getStatut() != StatutProjet.Valide) {
            throw new BusinessException("This project is not open for applications yet");
        }
        assertApplicationsOpen(projetStage);

        NiveauEtudes niveauEtudes = niveauEtudesRepository.findById(request.niveauEtudesId())
            .orElseThrow(() -> new ResourceNotFoundException("Niveau Etudes not found with id: " + request.niveauEtudesId()));

        Candidature candidature = new Candidature();
        candidature.setNomCandidat(request.nomCandidat());
        candidature.setEmail(request.email());
        candidature.setDateCandidature(request.dateCandidature());
        candidature.setProjetStage(projetStage);
        candidature.setNiveauEtudes(niveauEtudes);

        List<Competence> competences = new ArrayList<>();
        List<Long> competenceIds = new ArrayList<>();
        for (Long competenceId : request.competenceIds()) {
            Competence competence = competenceRepository.findById(competenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Competence not found with id: " + competenceId));
            competences.add(competence);
            competenceIds.add(competence.getId());
        }
        candidature.setCompetences(competences);

        double score = computeScore(candidature, competenceIds);
        candidature.setStatut(score < SCORE_ACCEPTANCE_THRESHOLD
            ? StatutCandidature.Refusee
            : StatutCandidature.Acceptee);

        Candidature saved = candidatureRepository.save(candidature);
        if (saved.getStatut() == StatutCandidature.Acceptee) {
            conventionStageService.createForAcceptedCandidature(saved);
        }
        log.info("Candidature created with id: {} and automatic decision {}", saved.getId(), saved.getStatut());
        return toResponse(saved);
    }

    public List<CandidatureResponse> resolvePendingCandidatures() {
        List<Candidature> pending = candidatureRepository.findByStatut(StatutCandidature.EnAttente);
        List<CandidatureResponse> resolved = new ArrayList<>();
        for (Candidature candidature : pending) {
            List<Long> competenceIds = candidature.getCompetences().stream()
                .map(Competence::getId)
                .collect(Collectors.toList());
            double score = computeScore(candidature, competenceIds);
            candidature.setStatut(score < SCORE_ACCEPTANCE_THRESHOLD
                ? StatutCandidature.Refusee
                : StatutCandidature.Acceptee);
            if (candidature.getStatut() == StatutCandidature.Acceptee) {
                conventionStageService.createForAcceptedCandidature(candidature);
            }
            log.info("Pending candidature {} resolved automatically to {} (score {})",
                candidature.getId(), candidature.getStatut(), score);
            resolved.add(toResponse(candidature));
        }
        return resolved;
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponse> findAll() {
        log.debug("Finding all Candidatures");
        return candidatureRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<CandidatureResponse> findPage(
            int page, String search, StatutCandidature statut, Long projetStageId, String mentorLogin) {
        Pageable pageable = PageRequest.of(page, 5);
        Page<Long> applicationIds = candidatureRepository.findPageIdsByScore(
            search.trim(), statut == null ? null : statut.name(), projetStageId, mentorLogin, pageable);
        List<Candidature> found = candidatureRepository.findAllById(applicationIds.getContent());
        var applicationById = found.stream().collect(Collectors.toMap(Candidature::getId, candidature -> candidature));
        Page<Candidature> applications = new PageImpl<>(
            applicationIds.getContent().stream().map(applicationById::get).collect(Collectors.toList()),
            pageable,
            applicationIds.getTotalElements()
        );
        return new PaginationResponse<>(
            applications.getContent().stream().map(this::toResponse).collect(Collectors.toList()),
            applications.getTotalElements(),
            applications.getTotalPages(),
            applications.getNumber(),
            applications.getSize()
        );
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponse> findByStatut(StatutCandidature statut) {
        log.debug("Finding Candidatures by statut: {}", statut);
        return candidatureRepository.findByStatut(statut).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponse> findByProjetStageId(Long projetStageId) {
        log.debug("Finding Candidatures by projetStageId: {}", projetStageId);
        return candidatureRepository.findByProjetStageId(projetStageId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponse> findByMentorLogin(String login) {
        log.debug("Finding Candidatures for mentor login: {}", login);
        return candidatureRepository.findByProjetStageMentorCompteLogin(login).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponse> findByNiveauEtudesId(Long niveauEtudesId) {
        log.debug("Finding Candidatures by niveauEtudesId: {}", niveauEtudesId);
        return candidatureRepository.findByNiveauEtudesId(niveauEtudesId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<CandidatureResponse> findById(Long id) {
        log.debug("Finding Candidature by id: {}", id);
        return candidatureRepository.findById(id).map(this::toResponse);
    }

    public void deleteCandidature(Long id) {
        log.info("Deleting Candidature with id: {}", id);
        Candidature candidature = candidatureRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Candidature not found with id: " + id));
        candidatureRepository.delete(candidature);
    }

    public CandidatureResponse accepterCandidature(Long id) {
        log.info("Accepter Candidature with id: {}", id);
        Candidature candidature = findPendingCandidature(id);
        candidature.setStatut(StatutCandidature.Acceptee);
        Candidature saved = candidatureRepository.save(candidature);
        conventionStageService.createForAcceptedCandidature(saved);
        log.info("Candidature accepted with id: {}", saved.getId());
        return toResponse(saved);
    }

    public CandidatureResponse refuserCandidature(Long id) {
        log.info("Refuser Candidature with id: {}", id);
        Candidature candidature = findPendingCandidature(id);
        candidature.setStatut(StatutCandidature.Refusee);
        Candidature saved = candidatureRepository.save(candidature);
        log.info("Candidature refused with id: {}", saved.getId());
        return toResponse(saved);
    }

    private void assertApplicationsOpen(ProjetStage projetStage) {
        if (!projetStage.isCandidaturesOuvertes()) {
            throw new BusinessException("This project is no longer accepting applications");
        }
        LocalDate deadline = projetStage.getDateLimiteCandidature() != null
            ? projetStage.getDateLimiteCandidature()
            : projetStage.getDateFin();
        if (deadline != null && LocalDate.now(clock).isAfter(deadline)) {
            throw new BusinessException("This project is no longer accepting applications");
        }
    }

    private CandidatureResponse toResponse(Candidature candidature) {
        List<Long> competenceIds = candidature.getCompetences().stream()
            .map(Competence::getId)
            .collect(Collectors.toList());
        List<CompetenceCompareeResponse> competencesComparees = candidature.getProjetStage().getCompetencesProjet()
            .stream()
            .map(required -> new CompetenceCompareeResponse(
                required.getCompetence().getId(),
                required.getCompetence().getLibelle(),
                required.getPoids() == null ? 0.0 : required.getPoids(),
                competenceIds.contains(required.getCompetence().getId())
            ))
            .collect(Collectors.toList());
        double poidsTotal = competencesComparees.stream()
            .mapToDouble(CompetenceCompareeResponse::poids)
            .sum();
        double poidsCorrespondance = competencesComparees.stream()
            .filter(CompetenceCompareeResponse::possedee)
            .mapToDouble(CompetenceCompareeResponse::poids)
            .sum();
        double score = computeScore(competencesComparees);

        return new CandidatureResponse(
            candidature.getId(),
            candidature.getNomCandidat(),
            candidature.getEmail(),
            candidature.getDateCandidature(),
            candidature.getStatut(),
            candidature.getProjetStage().getId(),
            candidature.getProjetStage().getTitre(),
            candidature.getNiveauEtudes().getId(),
            competenceIds,
            Math.round(score * 10.0) / 10.0,
            poidsCorrespondance,
            poidsTotal,
            competencesComparees
        );
    }

    private double computeScore(Candidature candidature, List<Long> competenceIds) {
        List<CompetenceCompareeResponse> competencesComparees = candidature.getProjetStage().getCompetencesProjet()
            .stream()
            .map(required -> new CompetenceCompareeResponse(
                required.getCompetence().getId(),
                required.getCompetence().getLibelle(),
                required.getPoids() == null ? 0.0 : required.getPoids(),
                competenceIds.contains(required.getCompetence().getId())
            ))
            .collect(Collectors.toList());
        return computeScore(competencesComparees);
    }

    private double computeScore(List<CompetenceCompareeResponse> competencesComparees) {
        double poidsTotal = competencesComparees.stream()
            .mapToDouble(CompetenceCompareeResponse::poids)
            .sum();
        double poidsCorrespondance = competencesComparees.stream()
            .filter(CompetenceCompareeResponse::possedee)
            .mapToDouble(CompetenceCompareeResponse::poids)
            .sum();
        double score = poidsTotal == 0 ? 0 : poidsCorrespondance / poidsTotal * 100;
        return Math.round(score * 10.0) / 10.0;
    }

    private Candidature findPendingCandidature(Long id) {
        Candidature candidature = candidatureRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Candidature not found with id: " + id));
        if (candidature.getStatut() != StatutCandidature.EnAttente) {
            throw new BusinessException("Only pending applications can receive a decision");
        }
        return candidature;
    }
}