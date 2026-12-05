package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.CandidatureResponse;
import java.util.Locale;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Slf4j
@Service
public class CandidatureNotificationService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean enabled;
    private final String host;
    private final String username;
    private final String password;
    private final String from;

    public CandidatureNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.brevo.enabled:false}") boolean enabled,
            @Value("${spring.mail.host:}") String host,
            @Value("${spring.mail.username:}") String username,
            @Value("${spring.mail.password:}") String password,
            @Value("${app.brevo.from:}") String from) {
        this.mailSenderProvider = mailSenderProvider;
        this.enabled = enabled;
        this.host = host;
        this.username = username;
        this.password = password;
        this.from = from;
    }

    public NotificationResult sendDecision(CandidatureResponse candidature) {
        return sendDecision(candidature, null);
    }

    public NotificationResult sendDecision(CandidatureResponse candidature, String activationUrl) {
        if (!enabled || !StringUtils.hasText(host) || !StringUtils.hasText(username)
                || !StringUtils.hasText(password) || !StringUtils.hasText(from)) {
            return new NotificationResult(
                "NOT_CONFIGURED",
                "Décision enregistrée. L’envoi Brevo n’est pas configuré; aucun e-mail n’a été envoyé."
            );
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            return new NotificationResult(
                "NOT_CONFIGURED",
                "Décision enregistrée, mais aucun expéditeur SMTP n’est disponible."
            );
        }

        boolean accepted = candidature.statut().name().equals("Acceptee");
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(candidature.email());
        message.setSubject(accepted
            ? "Réponse à votre candidature de stage"
            : "Mise à jour de votre candidature de stage");
        String decisionText = accepted
            ? String.format(Locale.FRENCH,
                "Bonjour %s,%n%nNous avons le plaisir de vous informer que votre candidature pour le projet de stage a été acceptée.%n%nCordialement,%nL’équipe RH",
                candidature.nomCandidat())
            : String.format(Locale.FRENCH,
                "Bonjour %s,%n%nNous vous remercions pour votre candidature. Après étude, nous ne pouvons malheureusement pas y donner une suite favorable.%n%nCordialement,%nL’équipe RH",
                candidature.nomCandidat());
        if (accepted && StringUtils.hasText(activationUrl)) {
            decisionText = String.format(Locale.FRENCH,
                "Bonjour %s,%n%nNous avons le plaisir de vous informer que votre candidature pour le projet de stage a été acceptée.%n%nPour activer votre compte et accéder au suivi de vos tâches, définissez votre mot de passe à l’aide du lien sécurisé ci-dessous. Ce lien expire dans 48 heures.%n%s%n%nCordialement,%nL’équipe RH",
                candidature.nomCandidat(), activationUrl);
        }
        message.setText(decisionText);

        try {
            mailSender.send(message);
            return new NotificationResult("SENT", "Décision enregistrée et notification envoyée par e-mail.");
        } catch (MailException mailException) {
            log.error("Failed to send decision email for candidature {}", candidature.id(), mailException);
            return new NotificationResult(
                "FAILED",
                "Décision enregistrée, mais l’e-mail n’a pas pu être envoyé. Vérifiez la configuration Brevo."
            );
        }
    }

    public NotificationResult sendActivation(CandidatCompteService.ActivationInvitation invitation) {
            if (invitation == null) {
                return new NotificationResult("ALREADY_ACTIVE", "Le compte candidat est déjà activé.");
            }
            if (!enabled || !StringUtils.hasText(host) || !StringUtils.hasText(username)
                    || !StringUtils.hasText(password) || !StringUtils.hasText(from)) {
                return new NotificationResult(
                    "NOT_CONFIGURED",
                    "Le compte a été préparé, mais l’envoi Brevo n’est pas configuré."
                );
            }
            JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
            if (mailSender == null) {
                return new NotificationResult(
                    "NOT_CONFIGURED",
                    "Le compte a été préparé, mais aucun expéditeur SMTP n’est disponible."
                );
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(invitation.email());
            message.setSubject("Activez votre espace candidat");
            message.setText(String.format(Locale.FRENCH,
                "Bonjour %s,%n%nVotre candidature a été acceptée. Activez votre espace de suivi et choisissez votre mot de passe avec ce lien sécurisé (valable 48 heures) :%n%s%n%nCordialement,%nL’équipe RH",
                invitation.name(), invitation.activationUrl()));
            try {
                mailSender.send(message);
                return new NotificationResult("SENT", "Le lien d’activation a été envoyé par e-mail.");
            } catch (MailException mailException) {
                log.error("Failed to send candidate activation email to {}", invitation.email(), mailException);
                return new NotificationResult(
                    "FAILED",
                    "Le compte a été préparé, mais l’e-mail d’activation n’a pas pu être envoyé."
                );
        }
    }

    public record NotificationResult(String status, String message) {}
}
