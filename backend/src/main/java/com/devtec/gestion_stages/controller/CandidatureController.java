package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.CandidatureRequest;
import com.devtec.gestion_stages.dto.CandidatureResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.service.CandidatureService;
import com.devtec.gestion_stages.service.CandidatureNotificationService;
import com.devtec.gestion_stages.service.CandidatureEmailWorker;
import com.devtec.gestion_stages.service.CandidatCompteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.constraints.Min;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import org.springframework.security.core.Authentication;

@RestController
@Validated
@RequestMapping("/api/candidatures")
public class CandidatureController {

    private final CandidatureService candidatureService;
    private final CandidatureNotificationService notificationService;
    private final CandidatureEmailWorker emailWorker;
    private final CandidatCompteService candidatCompteService;

    public CandidatureController(
            CandidatureService candidatureService,
            CandidatureNotificationService notificationService,
            CandidatureEmailWorker emailWorker,
            CandidatCompteService candidatCompteService) {
        this.candidatureService = candidatureService;
        this.notificationService = notificationService;
        this.emailWorker = emailWorker;
        this.candidatCompteService = candidatCompteService;
    }

    @PostMapping
    public ResponseEntity<CandidatureResponse> createCandidature(@RequestBody CandidatureRequest request) {
        CandidatureResponse candidature = candidatureService.createCandidature(request);
        if (candidature.statut() == StatutCandidature.Acceptee) {
            var invitation = candidatCompteService.prepareActivation(candidature.id());
            emailWorker.sendDecision(
                candidature, invitation == null ? null : invitation.activationUrl());
        } else {
            emailWorker.sendDecision(candidature, null);
        }
        return new ResponseEntity<>(candidature, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<CandidatureResponse>> findAll() {
        List<CandidatureResponse> candidatures = candidatureService.findAll();
        return ResponseEntity.ok(candidatures);
    }

    @GetMapping("/page")
    public ResponseEntity<PaginationResponse<CandidatureResponse>> findPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) StatutCandidature statut,
            @RequestParam(required = false) Long projetStageId) {
        return ResponseEntity.ok(candidatureService.findPage(page, search, statut, projetStageId, null));
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<CandidatureResponse>> findByStatut(@PathVariable StatutCandidature statut) {
        List<CandidatureResponse> candidatures = candidatureService.findByStatut(statut);
        return ResponseEntity.ok(candidatures);
    }

    @GetMapping("/projet/{projetStageId}")
    public ResponseEntity<List<CandidatureResponse>> findByProjetStageId(@PathVariable Long projetStageId) {
        List<CandidatureResponse> candidatures = candidatureService.findByProjetStageId(projetStageId);
        return ResponseEntity.ok(candidatures);
    }

    @GetMapping("/mentor")
    public ResponseEntity<List<CandidatureResponse>> findForCurrentMentor(Authentication authentication) {
        List<CandidatureResponse> candidatures = candidatureService.findByMentorLogin(authentication.getName());
        return ResponseEntity.ok(candidatures);
    }

    @GetMapping("/mentor/page")
    public ResponseEntity<PaginationResponse<CandidatureResponse>> findPageForCurrentMentor(
            Authentication authentication,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) StatutCandidature statut,
            @RequestParam(required = false) Long projetStageId) {
        return ResponseEntity.ok(candidatureService.findPage(page, search, statut, projetStageId, authentication.getName()));
    }

    @GetMapping("/niveau/{niveauEtudesId}")
    public ResponseEntity<List<CandidatureResponse>> findByNiveauEtudesId(@PathVariable Long niveauEtudesId) {
        List<CandidatureResponse> candidatures = candidatureService.findByNiveauEtudesId(niveauEtudesId);
        return ResponseEntity.ok(candidatures);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CandidatureResponse> findById(@PathVariable Long id) {
        Optional<CandidatureResponse> candidature = candidatureService.findById(id);
        return candidature.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCandidature(@PathVariable Long id) {
        candidatureService.deleteCandidature(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/invitation")
    public ResponseEntity<CandidatureNotificationService.NotificationResult> resendCandidateInvitation(
            @PathVariable Long id) {
        return ResponseEntity.ok(notificationService.sendActivation(candidatCompteService.prepareActivation(id)));
    }
}