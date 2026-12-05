package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.NiveauEtudesRequest;
import com.devtec.gestion_stages.dto.NiveauEtudesResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.entity.NiveauEtudes;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.NiveauEtudesRepository;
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
public class NiveauEtudesService {

    private final NiveauEtudesRepository niveauEtudesRepository;

    public NiveauEtudesService(NiveauEtudesRepository niveauEtudesRepository) {
        this.niveauEtudesRepository = niveauEtudesRepository;
    }

    public NiveauEtudesResponse createNiveauEtudes(NiveauEtudesRequest request) {
        log.info("Creating Niveau Etudes: {}", request.niveau());
        NiveauEtudes niveauEtudes = new NiveauEtudes();
        niveauEtudes.setNiveau(request.niveau());
        NiveauEtudes saved = niveauEtudesRepository.save(niveauEtudes);
        log.info("Niveau Etudes created with id: {}", saved.getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<NiveauEtudesResponse> findAll() {
        log.debug("Finding all Niveaux Etudes");
        return niveauEtudesRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<NiveauEtudesResponse> findPage(int page, String search) {
        Page<NiveauEtudes> niveaux = niveauEtudesRepository.findByNiveauContainingIgnoreCase(
            search.trim(), PageRequest.of(page, 5, Sort.by(Sort.Direction.ASC, "id")));
        return new PaginationResponse<>(
            niveaux.getContent().stream().map(this::toResponse).toList(),
            niveaux.getTotalElements(),
            niveaux.getTotalPages(),
            niveaux.getNumber(),
            niveaux.getSize()
        );
    }

    @Transactional(readOnly = true)
    public Optional<NiveauEtudesResponse> findById(Long id) {
        log.debug("Finding Niveau Etudes by id: {}", id);
        return niveauEtudesRepository.findById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Optional<NiveauEtudesResponse> findByNiveau(String niveau) {
        log.debug("Finding Niveau Etudes by niveau: {}", niveau);
        return niveauEtudesRepository.findByNiveau(niveau).stream().findFirst()
            .map(this::toResponse);
    }

    public NiveauEtudesResponse updateNiveauEtudes(Long id, NiveauEtudesRequest request) {
        log.info("Updating Niveau Etudes with id: {}", id);
        NiveauEtudes niveauEtudes = niveauEtudesRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Niveau Etudes not found with id: " + id));
        niveauEtudes.setNiveau(request.niveau());
        NiveauEtudes saved = niveauEtudesRepository.save(niveauEtudes);
        log.info("Niveau Etudes updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    private NiveauEtudesResponse toResponse(NiveauEtudes niveauEtudes) {
        return new NiveauEtudesResponse(niveauEtudes.getId(), niveauEtudes.getNiveau());
    }

    public void deleteNiveauEtudes(Long id) {
        log.info("Deleting Niveau Etudes with id: {}", id);
        NiveauEtudes niveauEtudes = niveauEtudesRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Niveau Etudes not found with id: " + id));
        niveauEtudesRepository.delete(niveauEtudes);
    }
}