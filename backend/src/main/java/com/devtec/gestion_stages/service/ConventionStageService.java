package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.ConventionStageRequest;
import com.devtec.gestion_stages.dto.ConventionStageResponse;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.ConventionStage;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import com.devtec.gestion_stages.repository.ConventionStageRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@Transactional
public class ConventionStageService {

    private final ConventionStageRepository conventionRepository;
    private final CandidatureRepository candidatureRepository;

    public ConventionStageService(ConventionStageRepository conventionRepository,
                                  CandidatureRepository candidatureRepository) {
        this.conventionRepository = conventionRepository;
        this.candidatureRepository = candidatureRepository;
    }

    public ConventionStage createForAcceptedCandidature(Candidature candidature) {
        ensureCandidatureAccepted(candidature);
        var existing = conventionRepository.findByCandidature_Id(candidature.getId());
        if (existing.isPresent()) {
            return existing.get();
        }

        LocalDate cohortStart = candidature.getProjetStage().getDateDebut();
        LocalDate referenceDate = cohortStart != null ? cohortStart : LocalDate.now();
        int recruitmentMonth = referenceDate.getMonthValue() >= 6 ? 6 : 1;
        int recruitmentYear = referenceDate.getYear();
        String suffix = "-" + recruitmentMonth + "-" + recruitmentYear;
        long sequence = conventionRepository.countByNumeroEndingWith(suffix) + 1;
        String numero = String.format("%02d-%d-%d", sequence, recruitmentMonth, recruitmentYear);
        while (conventionRepository.findByNumero(numero).isPresent()) {
            sequence++;
            numero = String.format("%02d-%d-%d", sequence, recruitmentMonth, recruitmentYear);
        }
        ConventionStage convention = new ConventionStage();
        convention.setNumero(numero);
        convention.setDateCreation(LocalDate.now());
        convention.setCandidature(candidature);
        log.info("Creating convention {} for accepted candidature {}", convention.getNumero(), candidature.getId());
        return conventionRepository.save(convention);
    }

    @Transactional
    public List<ConventionStageResponse> findAll() {
        createMissingAcceptedConventions();
        return conventionRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<ConventionStageResponse> findById(Long id) {
        return conventionRepository.findById(id).map(this::toResponse);
    }

    public ConventionStageResponse update(Long id, ConventionStageRequest request) {
        ConventionStage convention = conventionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Convention not found with id: " + id));
        Candidature candidature = findCandidature(request.candidatureId());
        ensureCandidatureAccepted(candidature);
        ensureNumeroAvailable(request.numero(), id);
        ensureCandidatureAvailable(request.candidatureId(), id);

        convention.setNumero(request.numero().trim());
        convention.setDateCreation(request.dateCreation());
        convention.setCandidature(candidature);
        return toResponse(conventionRepository.save(convention));
    }

    private void createMissingAcceptedConventions() {
        candidatureRepository.findByStatutAndConventionStageIsNull(StatutCandidature.Acceptee)
            .forEach(this::createForAcceptedCandidature);
    }

    public void delete(Long id) {
        ConventionStage convention = conventionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Convention not found with id: " + id));
        conventionRepository.delete(convention);
    }

    private Candidature findCandidature(Long id) {
        return candidatureRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Candidature not found with id: " + id));
    }

    private void ensureNumeroAvailable(String numero, Long excludedId) {
        conventionRepository.findByNumero(numero.trim())
            .filter(existing -> !existing.getId().equals(excludedId))
            .ifPresent(existing -> {
                throw new BusinessException("Convention number already exists: " + numero);
            });
    }

    private void ensureCandidatureAvailable(Long candidatureId, Long excludedId) {
        conventionRepository.findByCandidature_Id(candidatureId)
            .filter(existing -> !existing.getId().equals(excludedId))
            .ifPresent(existing -> {
                throw new BusinessException("Candidature already has a convention: " + candidatureId);
            });
    }

    private void ensureCandidatureAccepted(Candidature candidature) {
        if (candidature.getStatut() != StatutCandidature.Acceptee) {
            throw new BusinessException("A convention can only be created for an accepted candidature");
        }
    }

    private ConventionStageResponse toResponse(ConventionStage convention) {
        Candidature candidature = convention.getCandidature();
        return new ConventionStageResponse(
            convention.getId(),
            convention.getNumero(),
            convention.getDateCreation(),
            candidature.getId(),
            candidature.getNomCandidat(),
            candidature.getEmail(),
            candidature.getProjetStage().getTitre()
        );
    }
}
