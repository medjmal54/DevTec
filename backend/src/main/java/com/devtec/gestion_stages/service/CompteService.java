package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CompteRequest;
import com.devtec.gestion_stages.dto.CompteAdminResponse;
import com.devtec.gestion_stages.dto.CompteResponse;
import com.devtec.gestion_stages.dto.GestionCompteRequest;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.entity.AgentRH;
import com.devtec.gestion_stages.entity.Compte;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.exception.BusinessException;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.AgentRHRepository;
import com.devtec.gestion_stages.repository.CompteRepository;
import com.devtec.gestion_stages.repository.MentorRepository;
import com.devtec.gestion_stages.repository.ProjetStageRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class CompteService {

    private final CompteRepository compteRepository;
    private final MentorRepository mentorRepository;
    private final AgentRHRepository agentRHRepository;
    private final PasswordEncoder passwordEncoder;
    private final ProjetStageRepository projetStageRepository;
    @Value("${app.actor.login:admin}")
    private String actorLogin;
    public CompteService(CompteRepository compteRepository,
                          MentorRepository mentorRepository,
                          AgentRHRepository agentRHRepository,
                          PasswordEncoder passwordEncoder,
                          ProjetStageRepository projetStageRepository) {
        this.compteRepository = compteRepository;
        this.mentorRepository = mentorRepository;
        this.agentRHRepository = agentRHRepository;
        this.passwordEncoder = passwordEncoder;
        this.projetStageRepository = projetStageRepository;
    }

    public CompteResponse createCompte(CompteRequest request) {
        log.info("Creating compte with login: {}", request.login());
        ensureLoginAvailable(request.login());
        if (compteRepository.findByLogin(request.login()).isPresent()) {
            throw new BusinessException("Login already exists: " + request.login());
        }

        Compte compte = new Compte();
        compte.setLogin(request.login());
        compte.setMdp(passwordEncoder.encode(request.mdp()));

        if ("MENTOR".equalsIgnoreCase(request.role())) {
            Mentor mentor = new Mentor();
            mentor.setNom("Default Mentor");
            mentorRepository.save(mentor);
            compte.setMentor(mentor);
        } else if ("AGENT_RH".equalsIgnoreCase(request.role())) {
            AgentRH agentRH = new AgentRH();
            agentRH.setNom("Default Agent RH");
            agentRHRepository.save(agentRH);
            compte.setAgentRH(agentRH);
        }

        Compte saved = compteRepository.save(compte);
        log.info("Compte created with id: {}", saved.getId());
        return toResponse(saved);
    }

    public CompteAdminResponse createManagedCompte(GestionCompteRequest request) {
        String role = request.role().trim().toUpperCase();
        if (!role.equals("MENTOR") && !role.equals("AGENT_RH")) {
            throw new BusinessException("Unsupported account role: " + request.role());
        }
        if (request.mdp() == null || request.mdp().isBlank()) {
            throw new BusinessException("A password is required for a new account");
        }
        if (request.mdp().length() < 8) {
            throw new BusinessException("Password must contain at least 8 characters");
        }
        ensureLoginAvailable(request.login());
        if (compteRepository.findByLogin(request.login().trim()).isPresent()) {
            throw new BusinessException("Login already exists: " + request.login());
        }

        Compte compte = new Compte();
        compte.setLogin(request.login().trim());
        compte.setMdp(passwordEncoder.encode(request.mdp()));
        if (role.equals("MENTOR")) {
            Mentor mentor = new Mentor();
            mentor.setNom(request.nom().trim());
            mentor.setSpecialite(request.specialite() == null ? null : request.specialite().trim());
            compte.setMentor(mentorRepository.save(mentor));
        } else {
            AgentRH agent = new AgentRH();
            agent.setNom(request.nom().trim());
            compte.setAgentRH(agentRHRepository.save(agent));
        }
        return toAdminResponse(compteRepository.save(compte));
    }

    @Transactional(readOnly = true)
    public List<CompteAdminResponse> findAllManaged() {
        return compteRepository.findAll().stream()
            .map(this::toAdminResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<CompteAdminResponse> findManagedPage(int page, String search) {
        Page<Compte> comptes = compteRepository.findManagedPage(
            "%" + search.trim().toLowerCase() + "%",
            PageRequest.of(page, 5, Sort.by(Sort.Direction.ASC, "id")));
        return new PaginationResponse<>(
            comptes.getContent().stream().map(this::toAdminResponse).toList(),
            comptes.getTotalElements(),
            comptes.getTotalPages(),
            comptes.getNumber(),
            comptes.getSize()
        );
    }

    public CompteAdminResponse updateManagedCompte(Long id, GestionCompteRequest request) {
        Compte compte = compteRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Compte not found with id: " + id));
        String role = compte.getMentor() != null ? "MENTOR" : "AGENT_RH";
        if (!role.equalsIgnoreCase(request.role())) {
            throw new BusinessException("An account's role cannot be changed after creation");
        }
        compteRepository.findByLogin(request.login().trim())
            .filter(existing -> !existing.getId().equals(id))
            .ifPresent(existing -> {
                throw new BusinessException("Login already exists: " + request.login());
            });

        compte.setLogin(request.login().trim());
        if (request.mdp() != null && !request.mdp().isBlank()) {
            if (request.mdp().length() < 8) {
                throw new BusinessException("Password must contain at least 8 characters");
            }
            compte.setMdp(passwordEncoder.encode(request.mdp()));
        }
        if (compte.getMentor() != null) {
            compte.getMentor().setNom(request.nom().trim());
            compte.getMentor().setSpecialite(request.specialite() == null ? null : request.specialite().trim());
        } else {
            compte.getAgentRH().setNom(request.nom().trim());
        }
        return toAdminResponse(compteRepository.save(compte));
    }

    public void deleteManagedCompte(Long id, String requestingLogin) {
        Compte compte = compteRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Compte not found with id: " + id));
        if (compte.getLogin().equals(requestingLogin)) {
            throw new BusinessException("You cannot delete the account you are currently using");
        }
        if (compte.getMentor() != null) {
            Mentor mentor = compte.getMentor();
            if (projetStageRepository.existsByMentorId(mentor.getId())) {
                throw new BusinessException("Cannot delete a mentor account while the mentor has projects");
            }
            compteRepository.delete(compte);
            mentorRepository.delete(mentor);
        } else {
            if (compteRepository.countByAgentRHIsNotNull() <= 1) {
                throw new BusinessException("Cannot delete the last Agent RH account");
            }
            AgentRH agent = compte.getAgentRH();
            compteRepository.delete(compte);
            agentRHRepository.delete(agent);
        }
    }

    @Transactional(readOnly = true)
    public Optional<CompteResponse> findByLogin(String login) {
        log.debug("Finding compte by login: {}", login);
        return compteRepository.findByLogin(login).map(this::toResponse);
    }

    @Transactional(readOnly = true)
        public Optional<Compte> findEntityByLogin(String login) {
            log.debug("Finding compte entity by login: {}", login);
            return compteRepository.findByLogin(login);
        }

        @Transactional(readOnly = true)
    public Optional<CompteResponse> findById(Long id) {
        log.debug("Finding compte by id: {}", id);
        return compteRepository.findById(id).map(this::toResponse);
    }

    private CompteResponse toResponse(Compte compte) {
        Mentor mentor = compte.getMentor();
        AgentRH agentRH = compte.getAgentRH();
        String role = mentor != null ? "MENTOR" : agentRH != null ? "AGENT_RH" : null;

        return new CompteResponse(
            compte.getId(),
            compte.getLogin(),
            role,
            mentor != null ? mentor.getId() : null,
            agentRH != null ? agentRH.getId() : null,
            null
        );
    }

    private CompteAdminResponse toAdminResponse(Compte compte) {
        Mentor mentor = compte.getMentor();
        AgentRH agent = compte.getAgentRH();
        String role = mentor != null ? "MENTOR" : "AGENT_RH";
        return new CompteAdminResponse(
            compte.getId(), compte.getLogin(), role,
            mentor != null ? mentor.getNom() : agent.getNom(),
            mentor != null ? mentor.getSpecialite() : null,
            mentor != null ? mentor.getId() : null,
            agent != null ? agent.getId() : null
        );
    }

    private void ensureLoginAvailable(String login) {
        if (actorLogin.equalsIgnoreCase(login.trim())) {
            throw new BusinessException("This login is reserved for the administrator");
        }
    }

    public void deleteCompte(Long id) {
        log.info("Deleting compte with id: {}", id);
        Compte compte = compteRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Compte not found with id: " + id));
        compteRepository.delete(compte);
    }
}