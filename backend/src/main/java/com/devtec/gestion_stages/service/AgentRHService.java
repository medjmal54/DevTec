package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.AgentRHRequest;
import com.devtec.gestion_stages.dto.AgentRHResponse;
import com.devtec.gestion_stages.entity.AgentRH;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.AgentRHRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class AgentRHService {

    private final AgentRHRepository agentRHRepository;

    public AgentRHService(AgentRHRepository agentRHRepository) {
        this.agentRHRepository = agentRHRepository;
    }

    public AgentRHResponse createAgentRH(AgentRHRequest request) {
        log.info("Creating Agent RH: {}", request.nom());
        AgentRH agentRH = new AgentRH();
        agentRH.setNom(request.nom());
        AgentRH saved = agentRHRepository.save(agentRH);
        log.info("Agent RH created with id: {}", saved.getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AgentRHResponse> findAll() {
        log.debug("Finding all Agent RH");
        return agentRHRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<AgentRHResponse> findById(Long id) {
        log.debug("Finding Agent RH by id: {}", id);
        return agentRHRepository.findById(id).map(this::toResponse);
    }

    public AgentRHResponse updateAgentRH(Long id, AgentRHRequest request) {
        log.info("Updating Agent RH with id: {}", id);
        AgentRH agentRH = agentRHRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Agent RH not found with id: " + id));
        agentRH.setNom(request.nom());
        AgentRH saved = agentRHRepository.save(agentRH);
        log.info("Agent RH updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    private AgentRHResponse toResponse(AgentRH agentRH) {
        return new AgentRHResponse(agentRH.getId(), agentRH.getNom());
    }

    public void deleteAgentRH(Long id) {
        log.info("Deleting Agent RH with id: {}", id);
        AgentRH agentRH = agentRHRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Agent RH not found with id: " + id));
        agentRHRepository.delete(agentRH);
    }
}