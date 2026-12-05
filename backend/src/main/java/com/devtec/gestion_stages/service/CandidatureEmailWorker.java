package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CandidatureResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class CandidatureEmailWorker {

    private final CandidatureNotificationService notificationService;

    public CandidatureEmailWorker(CandidatureNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @Async
    public void sendDecision(CandidatureResponse candidature, String activationUrl) {
        try {
            CandidatureNotificationService.NotificationResult result =
                notificationService.sendDecision(candidature, activationUrl);
            log.info("Decision e-mail for candidature {} finished with status {}: {}",
                candidature.id(), result.status(), result.message());
        } catch (Exception exception) {
            log.error("Decision e-mail for candidature {} failed", candidature.id(), exception);
        }
    }
}
