package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.ProjetStageRequest;
import com.devtec.gestion_stages.dto.ProjetStageResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.dto.ValidationProjetRequest;
import com.devtec.gestion_stages.service.ProjetStageService;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@Validated
@RequestMapping("/api/projets-stage")
public class ProjetStageController {

    private final ProjetStageService projetStageService;

    public ProjetStageController(ProjetStageService projetStageService) {
        this.projetStageService = projetStageService;
    }

    @PostMapping
    public ResponseEntity<ProjetStageResponse> createProjetStage(@RequestBody ProjetStageRequest request,
                                                                  Authentication authentication) {
        ProjetStageResponse projetStage = projetStageService.createProjetStageForMentor(authentication.getName(), request);
        return new ResponseEntity<>(projetStage, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ProjetStageResponse>> findAll() {
        List<ProjetStageResponse> projets = projetStageService.findAll();
        return ResponseEntity.ok(projets);
    }

    @GetMapping("/public")
    public ResponseEntity<List<ProjetStageResponse>> findValidated() {
        return ResponseEntity.ok(projetStageService.findValidated());
    }

    @GetMapping("/page")
    public ResponseEntity<PaginationResponse<ProjetStageResponse>> findPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "all") String period) {
        return ResponseEntity.ok(projetStageService.findPage(page, search, period, null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjetStageResponse> findById(@PathVariable Long id) {
        Optional<ProjetStageResponse> projetStage = projetStageService.findById(id);
        return projetStage.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/mentor/{mentorId}")
    public ResponseEntity<List<ProjetStageResponse>> findByMentorId(@PathVariable Long mentorId) {
        List<ProjetStageResponse> projets = projetStageService.findByMentorId(mentorId);
        return ResponseEntity.ok(projets);
    }

    @GetMapping("/mentor")
    public ResponseEntity<List<ProjetStageResponse>> findForCurrentMentor(Authentication authentication) {
        List<ProjetStageResponse> projets = projetStageService.findByMentorLogin(authentication.getName());
        return ResponseEntity.ok(projets);
    }

    @GetMapping("/mentor/page")
    public ResponseEntity<PaginationResponse<ProjetStageResponse>> findPageForCurrentMentor(
            Authentication authentication,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "all") String period) {
        return ResponseEntity.ok(projetStageService.findPage(page, search, period, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjetStageResponse> updateProjetStage(@PathVariable Long id,
                                                                  @RequestBody ProjetStageRequest request,
                                                                  Authentication authentication) {
        return ResponseEntity.ok(projetStageService.updateProjetStageForMentor(authentication.getName(), id, request));
    }

    @PatchMapping("/{id}/validate")
    public ResponseEntity<ProjetStageResponse> validateProjetStage(@PathVariable Long id,
                                                                    @RequestBody ValidationProjetRequest request) {
        return ResponseEntity.ok(projetStageService.validateProjetStage(id, request));
    }

    @PatchMapping("/{id}/annuler")
    public ResponseEntity<ProjetStageResponse> cancelProjetStage(@PathVariable Long id) {
        return ResponseEntity.ok(projetStageService.cancelProjetStage(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProjetStage(@PathVariable Long id, Authentication authentication) {
        projetStageService.deleteProjetStageForMentor(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}