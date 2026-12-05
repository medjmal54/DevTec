package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.entity.Compte;
import com.devtec.gestion_stages.entity.CandidatCompte;
import com.devtec.gestion_stages.repository.CandidatCompteRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Slf4j
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final CompteService compteService;
    private final CandidatCompteRepository candidatCompteRepository;
    private final String actorLogin;
    private final UserDetails actorUser;

    public CustomUserDetailsService(
            CompteService compteService,
            CandidatCompteRepository candidatCompteRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.actor.login:admin}") String actorLogin,
            @Value("${app.actor.password:admin}") String actorPassword) {
        this.compteService = compteService;
        this.candidatCompteRepository = candidatCompteRepository;
        this.actorLogin = actorLogin;
        this.actorUser = User.builder()
            .username(actorLogin)
            .password(passwordEncoder.encode(actorPassword))
            .roles("ACTOR")
            .build();
    }

    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        log.debug("Loading user by login: {}", login);
        if (actorLogin.equalsIgnoreCase(login)) {
            return actorUser;
        }

        Optional<Compte> compteOpt = compteService.findEntityByLogin(login);
        
        if (!compteOpt.isPresent()) {
            return candidatCompteRepository.findByEmailIgnoreCase(login)
                .map(this::candidateUser)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with login: " + login));
        }

        Compte compte = compteOpt.get();

        String role = compte.getAgentRH() != null ? "AGENT_RH"
            : compte.getMentor() != null ? "MENTOR" : null;
        if (role == null) {
            throw new UsernameNotFoundException("No role is assigned to account: " + login);
        }

        return User.builder()
            .username(compte.getLogin())
            .password(compte.getMdp())
            .roles(role)
            .build();
    }

    private UserDetails candidateUser(CandidatCompte candidate) {
        boolean activated = candidate.getMotDePasse() != null && !candidate.getMotDePasse().isBlank();
        return User.builder()
            .username(candidate.getEmail())
            .password(activated ? candidate.getMotDePasse() : "{noop}inactive-candidate-account")
            .disabled(!activated)
            .roles("CANDIDAT")
            .build();
    }
}