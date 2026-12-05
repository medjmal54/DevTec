package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CompetenceRequest;
import com.devtec.gestion_stages.dto.CompetenceResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.entity.Competence;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.CompetenceRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class CompetenceService {

    private final CompetenceRepository competenceRepository;

    public CompetenceService(CompetenceRepository competenceRepository) {
        this.competenceRepository = competenceRepository;
    }

    public CompetenceResponse createCompetence(CompetenceRequest request) {
        log.info("Creating Competence: {}", request.libelle());
        Competence competence = new Competence();
        competence.setLibelle(request.libelle());
        Competence saved = competenceRepository.save(competence);
        log.info("Competence created with id: {}", saved.getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CompetenceResponse> findAll() {
        log.debug("Finding all Competences");
        return competenceRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<CompetenceResponse> findPage(int page, String search) {
        Page<Competence> competences = competenceRepository.findByLibelleContainingIgnoreCase(
            search.trim(), PageRequest.of(page, 5, Sort.by(Sort.Direction.ASC, "id")));
        return new PaginationResponse<>(
            competences.getContent().stream().map(this::toResponse).toList(),
            competences.getTotalElements(),
            competences.getTotalPages(),
            competences.getNumber(),
            competences.getSize()
        );
    }

    @Transactional(readOnly = true)
    public Optional<CompetenceResponse> findById(Long id) {
        log.debug("Finding Competence by id: {}", id);
        return competenceRepository.findById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<CompetenceResponse> findByLibelle(String libelle) {
        log.debug("Finding Competences by libelle: {}", libelle);
        return competenceRepository.findByLibelle(libelle).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public CompetenceResponse updateCompetence(Long id, CompetenceRequest request) {
        log.info("Updating Competence with id: {}", id);
        Competence competence = competenceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Competence not found with id: " + id));
        competence.setLibelle(request.libelle());
        Competence saved = competenceRepository.save(competence);
        log.info("Competence updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    private CompetenceResponse toResponse(Competence competence) {
        return new CompetenceResponse(competence.getId(), competence.getLibelle());
    }

    public void deleteCompetence(Long id) {
        log.info("Deleting Competence with id: {}", id);
        Competence competence = competenceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Competence not found with id: " + id));
        competenceRepository.delete(competence);
    }
}