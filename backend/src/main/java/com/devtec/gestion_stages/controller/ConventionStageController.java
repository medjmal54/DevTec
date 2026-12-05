package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.ConventionStageRequest;
import com.devtec.gestion_stages.dto.ConventionStageResponse;
import com.devtec.gestion_stages.service.ConventionStageService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conventions")
public class ConventionStageController {

    private final ConventionStageService conventionService;

    public ConventionStageController(ConventionStageService conventionService) {
        this.conventionService = conventionService;
    }

    @GetMapping
    public ResponseEntity<List<ConventionStageResponse>> findAll() {
        return ResponseEntity.ok(conventionService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConventionStageResponse> findById(@PathVariable Long id) {
        return conventionService.findById(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ConventionStageResponse> update(
            @PathVariable Long id, @Valid @RequestBody ConventionStageRequest request) {
        return ResponseEntity.ok(conventionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        conventionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
