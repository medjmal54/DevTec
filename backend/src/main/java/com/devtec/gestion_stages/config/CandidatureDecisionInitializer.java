package com.devtec.gestion_stages.config;

import com.devtec.gestion_stages.dto.CandidatureResponse;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;
import com.devtec.gestion_stages.service.CandidatCompteService;
import com.devtec.gestion_stages.service.CandidatureEmailWorker;
import com.devtec.gestion_stages.service.CandidatureService;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class CandidatureDecisionInitializer implements ApplicationRunner {

    private final CandidatureService candidatureService;
    private final CandidatureEmailWorker emailWorker;
    private final CandidatCompteService candidatCompteService;

    public CandidatureDecisionInitializer(
            CandidatureService candidatureService,
            CandidatureEmailWorker emailWorker,
            CandidatCompteService candidatCompteService) {
        this.candidatureService = candidatureService;
        this.emailWorker = emailWorker;
        this.candidatCompteService = candidatCompteService;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<CandidatureResponse> resolved = candidatureService.resolvePendingCandidatures();
        if (resolved.isEmpty()) {
            return;
        }
        log.info("{} candidature(s) en attente ont été décidées automatiquement au démarrage.", resolved.size());
        for (CandidatureResponse candidature : resolved) {
            if (candidature.statut() == StatutCandidature.Acceptee) {
                var invitation = candidatCompteService.prepareActivation(candidature.id());
                emailWorker.sendDecision(candidature, invitation == null ? null : invitation.activationUrl());
            } else {
                emailWorker.sendDecision(candidature, null);
            }
        }
    }
}
