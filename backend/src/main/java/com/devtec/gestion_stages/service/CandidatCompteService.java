package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CandidatActivationRequest;
import com.devtec.gestion_stages.dto.CompteResponse;
import com.devtec.gestion_stages.entity.CandidatCompte;
import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.CandidatCompteRepository;
import com.devtec.gestion_stages.repository.CandidatureRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@Transactional
public class CandidatCompteService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final CandidatCompteRepository candidatCompteRepository;
    private final CandidatureRepository candidatureRepository;
    private final PasswordEncoder passwordEncoder;
    private final String frontendUrl;

    public CandidatCompteService(
            CandidatCompteRepository candidatCompteRepository,
            CandidatureRepository candidatureRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.candidatCompteRepository = candidatCompteRepository;
        this.candidatureRepository = candidatureRepository;
        this.passwordEncoder = passwordEncoder;
        this.frontendUrl = frontendUrl;
    }

    public ActivationInvitation prepareActivation(Long candidatureId) {
        Candidature candidature = candidatureRepository.findById(candidatureId)
            .orElseThrow(() -> new ResourceNotFoundException("Candidature not found with id: " + candidatureId));
        if (candidature.getStatut() != StatutCandidature.Acceptee) {
            throw new BusinessException("Only accepted candidates can activate an account");
        }

        String email = candidature.getEmail().trim().toLowerCase();
        CandidatCompte candidat = candidatCompteRepository.findByEmailIgnoreCase(email)
            .orElseGet(() -> {
                CandidatCompte created = new CandidatCompte();
                created.setEmail(email);
                created.setNom(candidature.getNomCandidat());
                return created;
            });
        candidat = candidatCompteRepository.save(candidat);
        candidature.setCandidatCompte(candidat);
        candidatureRepository.save(candidature);
        if (StringUtils.hasText(candidat.getMotDePasse())) {
            return null;
        }

        byte[] randomToken = new byte[32];
        SECURE_RANDOM.nextBytes(randomToken);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomToken);
        candidat.setActivationTokenHash(hashToken(token));
        candidat.setActivationTokenExpiresAt(Instant.now().plus(48, ChronoUnit.HOURS));
        CandidatCompte saved = candidatCompteRepository.save(candidat);

        String separator = frontendUrl.contains("?") ? "&" : "?";
        String activationUrl = frontendUrl.replaceAll("/+$", "")
            + "/activate-candidate" + separator + "token=" + token;
        log.info("Prepared candidate account activation for candidature {}", candidatureId);
        return new ActivationInvitation(saved.getEmail(), saved.getNom(), activationUrl);
    }

    public void activate(CandidatActivationRequest request) {
        CandidatCompte candidat = candidatCompteRepository.findByActivationTokenHash(hashToken(request.token()))
            .orElseThrow(() -> new BusinessException("The activation link is invalid or has expired"));
        if (candidat.getActivationTokenExpiresAt() == null
                || !candidat.getActivationTokenExpiresAt().isAfter(Instant.now())) {
            throw new BusinessException("The activation link is invalid or has expired");
        }
        candidat.setMotDePasse(passwordEncoder.encode(request.password()));
        candidat.setActivationTokenHash(null);
        candidat.setActivationTokenExpiresAt(null);
        candidatCompteRepository.save(candidat);
        log.info("Activated candidate account {}", candidat.getId());
    }

    @Transactional(readOnly = true)
    public CompteResponse findByEmail(String email) {
        CandidatCompte candidat = candidatCompteRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate account not found"));
        return toResponse(candidat);
    }

    @Transactional(readOnly = true)
    public CandidatCompte findEntityByEmail(String email) {
        return candidatCompteRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("Candidate account not found"));
    }

    private CompteResponse toResponse(CandidatCompte candidat) {
        return new CompteResponse(candidat.getId(), candidat.getEmail(), "CANDIDAT", null, null, candidat.getId());
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    public record ActivationInvitation(String email, String name, String activationUrl) {}
}
