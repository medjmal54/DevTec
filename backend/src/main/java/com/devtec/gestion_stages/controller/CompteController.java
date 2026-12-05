package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.CompteRequest;
import com.devtec.gestion_stages.dto.CompteAdminResponse;
import com.devtec.gestion_stages.dto.CompteResponse;
import com.devtec.gestion_stages.dto.GestionCompteRequest;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.service.CompteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import org.springframework.security.core.Authentication;

@RestController
@Validated
@RequestMapping("/api/comptes")
public class CompteController {

    private final CompteService compteService;

    public CompteController(CompteService compteService) {
        this.compteService = compteService;
    }

    @GetMapping
    public ResponseEntity<java.util.List<CompteAdminResponse>> findAllManaged() {
        return ResponseEntity.ok(compteService.findAllManaged());
    }

    @GetMapping("/page")
    public ResponseEntity<PaginationResponse<CompteAdminResponse>> findManagedPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "") String search) {
        return ResponseEntity.ok(compteService.findManagedPage(page, search));
    }

    @PostMapping("/gestion")
    public ResponseEntity<CompteAdminResponse> createManaged(@Valid @RequestBody GestionCompteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(compteService.createManagedCompte(request));
    }

    @PutMapping("/{id}/gestion")
    public ResponseEntity<CompteAdminResponse> updateManaged(
            @PathVariable Long id, @Valid @RequestBody GestionCompteRequest request) {
        return ResponseEntity.ok(compteService.updateManagedCompte(id, request));
    }

    @PostMapping
    public ResponseEntity<CompteResponse> createCompte(@RequestBody CompteRequest request) {
        CompteResponse compte = compteService.createCompte(request);
        return new ResponseEntity<>(compte, HttpStatus.CREATED);
    }

    @GetMapping("/login/{login}")
    public ResponseEntity<CompteResponse> findByLogin(@PathVariable String login) {
        Optional<CompteResponse> compte = compteService.findByLogin(login);
        return compte.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<CompteResponse> findById(@PathVariable Long id) {
        Optional<CompteResponse> compte = compteService.findById(id);
        return compte.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<Void> deleteCompte(@PathVariable Long id, Authentication authentication) {
        compteService.deleteManagedCompte(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}