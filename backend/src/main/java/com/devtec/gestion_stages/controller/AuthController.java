package com.devtec.gestion_stages.controller;

import com.devtec.gestion_stages.dto.CompteRequest;
import com.devtec.gestion_stages.dto.CompteResponse;
import com.devtec.gestion_stages.security.JwtTokenProvider;
import com.devtec.gestion_stages.service.CompteService;
import com.devtec.gestion_stages.dto.AuthRequest;
import com.devtec.gestion_stages.dto.AuthResponse;
import com.devtec.gestion_stages.dto.CandidatActivationRequest;
import com.devtec.gestion_stages.security.JwtCookieService;
import com.devtec.gestion_stages.service.CandidatCompteService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final CompteService compteService;
    private final JwtCookieService jwtCookieService;
    private final CandidatCompteService candidatCompteService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtTokenProvider tokenProvider,
                          CompteService compteService,
                          JwtCookieService jwtCookieService,
                          CandidatCompteService candidatCompteService) {
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.compteService = compteService;
        this.jwtCookieService = jwtCookieService;
        this.candidatCompteService = candidatCompteService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request,
                                               HttpServletResponse response) {
        log.info("Login request for user: {}", request.login());

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.login(), request.mdp()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = tokenProvider.generateToken(authentication);
        jwtCookieService.addToken(response, token);

        String role = roleFrom(authentication);

        return ResponseEntity.ok(new AuthResponse(token, role));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        jwtCookieService.clearToken(response);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/candidate/activate")
    public ResponseEntity<Void> activateCandidate(@Valid @RequestBody CandidatActivationRequest request) {
        candidatCompteService.activate(request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<CompteResponse> register(@RequestBody CompteRequest request) {
        log.info("Registration request for user: {}", request.login());
        CompteResponse compte = compteService.createCompte(request);
        return new ResponseEntity<>(compte, HttpStatus.CREATED);
    }

    @GetMapping("/me")
    public ResponseEntity<CompteResponse> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        String username = authentication.getName();
        if (hasRole(authentication, "ACTOR")) {
            return ResponseEntity.ok(new CompteResponse(null, username, "ACTOR", null, null, null));
        }
        if (hasRole(authentication, "CANDIDAT")) {
            return ResponseEntity.ok(candidatCompteService.findByEmail(username));
        }
        Optional<CompteResponse> compte = compteService.findByLogin(username);
        
        return compte.map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private String roleFrom(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .map(authority -> authority.getAuthority())
            .filter(authority -> authority.startsWith("ROLE_"))
            .map(authority -> authority.substring("ROLE_".length()))
            .findFirst()
            .orElse(null);
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_" + role));
    }
}