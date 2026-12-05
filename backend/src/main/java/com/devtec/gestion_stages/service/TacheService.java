package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.TacheRequest;
import com.devtec.gestion_stages.dto.TacheResponse;
import com.devtec.gestion_stages.entity.CandidatCompte;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.Tache;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.entity.enums.StatutTache;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.repository.CandidatCompteRepository;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import com.devtec.gestion_stages.repository.TacheRepository;
import org.springframework.security.access.AccessDeniedException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class TacheService {

    private final TacheRepository tacheRepository;
    private final ProjetStageRepository projetStageRepository;
    private final MentorRepository mentorRepository;
    private final CandidatureRepository candidatureRepository;
    private final CandidatCompteRepository candidatCompteRepository;

    public TacheService(TacheRepository tacheRepository,
                         ProjetStageRepository projetStageRepository,
                         MentorRepository mentorRepository,
                         CandidatureRepository candidatureRepository,
                         CandidatCompteRepository candidatCompteRepository) {
        this.tacheRepository = tacheRepository;
        this.projetStageRepository = projetStageRepository;
        this.mentorRepository = mentorRepository;
        this.candidatureRepository = candidatureRepository;
        this.candidatCompteRepository = candidatCompteRepository;
    }

    public TacheResponse createTache(Long projetStageId, TacheRequest request) {
        log.info("Creating Tache for projetStageId: {}", projetStageId);
        ProjetStage projetStage = projetStageRepository.findById(projetStageId)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + projetStageId));

        Tache tache = new Tache();
        tache.setLibelle(request.libelle());
        tache.setProjetStage(projetStage);
        Tache saved = tacheRepository.save(tache);
        log.info("Tache created with id: {}", saved.getId());
        return toResponse(saved);
    }

    public TacheResponse createTacheForMentor(String login, Long projetStageId, TacheRequest request) {
        requireMentorProject(login, projetStageId);
        return createTache(projetStageId, request);
    }

    @Transactional(readOnly = true)
    public List<TacheResponse> findByProjetStageId(Long projetStageId) {
        log.debug("Finding Taches by projetStageId: {}", projetStageId);
        return tacheRepository.findByProjetStageIdAndCandidatureIsNull(projetStageId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TacheResponse> findCandidateTasksForMentor(String login, Long candidatureId) {
        Candidature candidature = requireMentorAcceptedCandidature(login, candidatureId);
        return tacheRepository.findByCandidatureId(
            candidature.getId(), Sort.by(Sort.Direction.ASC, "id")).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public TacheResponse createCandidateTaskForMentor(String login, Long candidatureId, TacheRequest request) {
        Candidature candidature = requireMentorAcceptedCandidature(login, candidatureId);
        Tache task = new Tache();
        task.setLibelle(request.libelle().trim());
        task.setProjetStage(candidature.getProjetStage());
        task.setCandidature(candidature);
        task.setStatut(StatutTache.A_FAIRE);
        task.setParentTache(resolveParent(request.parentTacheId(), candidatureId));
        return toResponse(tacheRepository.save(task));
    }

    public TacheResponse updateCandidateTaskForMentor(String login, Long id, TacheRequest request) {
        Tache task = findTask(id);
        requireMentorAcceptedCandidature(login, requireAssignedCandidatureId(task));
        task.setLibelle(request.libelle().trim());
        task.setParentTache(resolveParent(request.parentTacheId(), task.getCandidature().getId()));
        return toResponse(tacheRepository.save(task));
    }

    public TacheResponse updateCandidateTaskStatusForMentor(String login, Long id, StatutTache status) {
        Tache task = findTask(id);
        requireMentorAcceptedCandidature(login, requireAssignedCandidatureId(task));
        task.setStatut(status);
        return toResponse(tacheRepository.save(task));
    }

    public void deleteCandidateTaskForMentor(String login, Long id) {
        Tache task = findTask(id);
        requireMentorAcceptedCandidature(login, requireAssignedCandidatureId(task));
        if (tacheRepository.existsByParentTacheId(id)) {
            throw new BusinessException("Delete the subtasks before deleting their parent task");
        }
        tacheRepository.delete(task);
    }

    @Transactional(readOnly = true)
    public List<TacheResponse> findTasksForCandidate(String email) {
        CandidatCompte candidate = candidatCompteRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate account not found"));
        return tacheRepository.findByCandidature_CandidatCompte_EmailIgnoreCase(
            candidate.getEmail(), Sort.by(Sort.Direction.ASC, "id")).stream()
            .filter(task -> task.getCandidature().getStatut() == StatutCandidature.Acceptee)
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public TacheResponse updateTaskStatusForCandidate(String email, Long id, StatutTache status) {
        Tache task = findTask(id);
        Candidature candidature = task.getCandidature();
        if (candidature == null
                || candidature.getStatut() != StatutCandidature.Acceptee
                || candidature.getCandidatCompte() == null
                || !candidature.getCandidatCompte().getEmail().equalsIgnoreCase(email)) {
            throw new ResourceNotFoundException("Task not found for this candidate");
        }
        task.setStatut(status);
        return toResponse(tacheRepository.save(task));
    }

    @Transactional(readOnly = true)
    public Optional<TacheResponse> findById(Long id) {
        log.debug("Finding Tache by id: {}", id);
        return tacheRepository.findById(id).map(this::toResponse);
    }

    public TacheResponse updateTache(Long id, TacheRequest request) {
        log.info("Updating Tache with id: {}", id);
        Tache tache = tacheRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache not found with id: " + id));
        tache.setLibelle(request.libelle());
        Tache saved = tacheRepository.save(tache);
        log.info("Tache updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    public TacheResponse updateTacheForMentor(String login, Long id, TacheRequest request) {
        Tache tache = tacheRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache not found with id: " + id));
        requireMentorProject(login, tache.getProjetStage().getId());
        return updateTache(id, request);
    }

    @Transactional(readOnly = true)
    public void ensureMentorCanViewProject(String login, Long projetStageId) {
        requireMentorProject(login, projetStageId);
    }

    public void deleteTacheForMentor(String login, Long id) {
        Tache tache = tacheRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache not found with id: " + id));
        requireMentorProject(login, tache.getProjetStage().getId());
        tacheRepository.delete(tache);
    }

    private TacheResponse toResponse(Tache tache) {
        return new TacheResponse(
            tache.getId(),
            tache.getLibelle(),
            tache.getProjetStage().getId(),
            tache.getProjetStage().getTitre(),
            tache.getCandidature() == null ? null : tache.getCandidature().getId(),
            tache.getParentTache() == null ? null : tache.getParentTache().getId(),
            tache.getStatut()
        );
    }

    private Tache findTask(Long id) {
        return tacheRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache not found with id: " + id));
    }

    private Long requireAssignedCandidatureId(Tache task) {
        if (task.getCandidature() == null) {
            throw new BusinessException("This is not a candidate-assigned task");
        }
        return task.getCandidature().getId();
    }

    private Tache resolveParent(Long parentId, Long candidatureId) {
        if (parentId == null) return null;
        Tache parent = findTask(parentId);
        if (parent.getCandidature() == null
                || !parent.getCandidature().getId().equals(candidatureId)
                || parent.getParentTache() != null) {
            throw new BusinessException("A subtask must belong to a top-level task for the same candidate");
        }
        return parent;
    }

    private Candidature requireMentorAcceptedCandidature(String login, Long candidatureId) {
        Candidature candidature = candidatureRepository.findById(candidatureId)
            .orElseThrow(() -> new ResourceNotFoundException("Candidature not found with id: " + candidatureId));
        if (candidature.getStatut() != StatutCandidature.Acceptee) {
            throw new BusinessException("Tasks can only be assigned to accepted candidates");
        }
        requireMentorProject(login, candidature.getProjetStage().getId());
        return candidature;
    }

    public void deleteTache(Long id) {
        log.info("Deleting Tache with id: {}", id);
        Tache tache = tacheRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache not found with id: " + id));
        tacheRepository.delete(tache);
    }

    private void requireMentorProject(String login, Long projetStageId) {
        Mentor mentor = mentorRepository.findByCompte_Login(login)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found for account: " + login));
        ProjetStage project = projetStageRepository.findById(projetStageId)
            .orElseThrow(() -> new ResourceNotFoundException("Projet Stage not found with id: " + projetStageId));
        if (!project.getMentor().getId().equals(mentor.getId())) {
            throw new AccessDeniedException("Mentors can only manage tasks for their own projects");
        }
    }
}