package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.TacheRequest;
import com.devtec.gestion_stages.dto.TacheResponse;
import com.devtec.gestion_stages.dto.TacheStatusRequest;
import com.devtec.gestion_stages.service.TacheService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

@RestController
@RequestMapping("/api/taches")
public class TacheController {

    private final TacheService tacheService;

    public TacheController(TacheService tacheService) {
        this.tacheService = tacheService;
    }

    @GetMapping("/candidat")
    public ResponseEntity<List<TacheResponse>> findTasksForCandidate(Authentication authentication) {
        return ResponseEntity.ok(tacheService.findTasksForCandidate(authentication.getName()));
    }

    @GetMapping("/candidature/{candidatureId}")
    public ResponseEntity<List<TacheResponse>> findCandidateTasksForMentor(
            @PathVariable Long candidatureId, Authentication authentication) {
        return ResponseEntity.ok(tacheService.findCandidateTasksForMentor(authentication.getName(), candidatureId));
    }

    @PostMapping("/candidature/{candidatureId}")
    public ResponseEntity<TacheResponse> createCandidateTaskForMentor(
            @PathVariable Long candidatureId,
            @Valid @RequestBody TacheRequest request,
            Authentication authentication) {
        return new ResponseEntity<>(
            tacheService.createCandidateTaskForMentor(authentication.getName(), candidatureId, request),
            HttpStatus.CREATED
        );
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<TacheResponse> updateTaskStatus(
            @PathVariable Long id,
            @Valid @RequestBody TacheStatusRequest request,
            Authentication authentication) {
        if (isCandidate(authentication)) {
            return ResponseEntity.ok(tacheService.updateTaskStatusForCandidate(
                authentication.getName(), id, request.statut()));
        }
        if (isMentor(authentication)) {
            return ResponseEntity.ok(tacheService.updateCandidateTaskStatusForMentor(
                authentication.getName(), id, request.statut()));
        }
        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }

    @PostMapping("/projet/{projetStageId}")
    public ResponseEntity<TacheResponse> createTache(@PathVariable Long projetStageId,
                                                      @Valid @RequestBody TacheRequest request,
                                                      Authentication authentication) {
        TacheResponse tache = isMentor(authentication)
            ? tacheService.createTacheForMentor(authentication.getName(), projetStageId, request)
            : tacheService.createTache(projetStageId, request);
        return new ResponseEntity<>(tache, HttpStatus.CREATED);
    }

    @GetMapping("/projet/{projetStageId}")
    public ResponseEntity<List<TacheResponse>> findByProjetStageId(@PathVariable Long projetStageId,
                                                                   Authentication authentication) {
        if (isMentor(authentication)) {
            tacheService.ensureMentorCanViewProject(authentication.getName(), projetStageId);
        }
        List<TacheResponse> taches = tacheService.findByProjetStageId(projetStageId);
        return ResponseEntity.ok(taches);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TacheResponse> findById(@PathVariable Long id, Authentication authentication) {
        Optional<TacheResponse> tache = tacheService.findById(id);
        if (isMentor(authentication) && tache.isPresent()) {
            tacheService.ensureMentorCanViewProject(authentication.getName(), tache.get().projetStageId());
        }
        return tache.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<TacheResponse> updateTache(@PathVariable Long id, @Valid @RequestBody TacheRequest request,
                                                      Authentication authentication) {
        TacheResponse existing = tacheService.findById(id)
            .orElseThrow(() -> new com.devtec.gestion_stages.exception.ResourceNotFoundException(
                "Tache not found with id: " + id));
        TacheResponse tache = isMentor(authentication)
            ? existing.candidatureId() == null
                ? tacheService.updateTacheForMentor(authentication.getName(), id, request)
                : tacheService.updateCandidateTaskForMentor(authentication.getName(), id, request)
            : tacheService.updateTache(id, request);
        return ResponseEntity.ok(tache);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTache(@PathVariable Long id, Authentication authentication) {
        if (isMentor(authentication)) {
            TacheResponse existing = tacheService.findById(id)
                .orElseThrow(() -> new com.devtec.gestion_stages.exception.ResourceNotFoundException(
                    "Tache not found with id: " + id));
            if (existing.candidatureId() == null) {
                tacheService.deleteTacheForMentor(authentication.getName(), id);
            } else {
                tacheService.deleteCandidateTaskForMentor(authentication.getName(), id);
            }
        } else {
            tacheService.deleteTache(id);
        }
        return ResponseEntity.noContent().build();
    }

    private boolean isMentor(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .anyMatch("ROLE_MENTOR"::equals);
    }

    private boolean isCandidate(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .anyMatch("ROLE_CANDIDAT"::equals);
    }
}