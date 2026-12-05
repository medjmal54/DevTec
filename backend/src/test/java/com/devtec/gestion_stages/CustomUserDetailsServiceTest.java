package com.devtec.gestion_stages;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.devtec.gestion_stages.entity.AgentRH;
import com.devtec.gestion_stages.entity.Compte;
import com.devtec.gestion_stages.entity.CandidatCompte;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.repository.CandidatCompteRepository;
import com.devtec.gestion_stages.service.CompteService;
import com.devtec.gestion_stages.service.CustomUserDetailsService;
import java.util.Optional;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class CustomUserDetailsServiceTest {

    @Test
    void assignsAgentRhAuthorityToAgentAccount() {
        assertRoleFor(account -> account.setAgentRH(new AgentRH()), "ROLE_AGENT_RH");
    }

    @Test
    void assignsMentorAuthorityToMentorAccount() {
        assertRoleFor(account -> account.setMentor(new Mentor()), "ROLE_MENTOR");
    }

    private void assertRoleFor(Consumer<Compte> assignRole, String expectedAuthority) {
        Compte account = new Compte();
        account.setLogin("demo@example.test");
        account.setMdp("encoded-password");
        assignRole.accept(account);

        CompteService compteService = mock(CompteService.class);
        when(compteService.findEntityByLogin(account.getLogin())).thenReturn(Optional.of(account));

        UserDetails user = new CustomUserDetailsService(
            compteService, mock(CandidatCompteRepository.class), new BCryptPasswordEncoder(), "admin", "admin")
            .loadUserByUsername(account.getLogin());

        assertTrue(user.getAuthorities().contains(new SimpleGrantedAuthority(expectedAuthority)));
    }

    @Test
    void providesConfiguredStaticAdministratorWithoutDatabaseAccount() {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        CustomUserDetailsService userDetailsService = new CustomUserDetailsService(
            mock(CompteService.class), mock(CandidatCompteRepository.class), passwordEncoder, "admin", "admin");

        UserDetails user = userDetailsService.loadUserByUsername("admin");

        assertTrue(user.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ACTOR")));
        assertTrue(passwordEncoder.matches("admin", user.getPassword()));
    }

    @Test
    void assignsCandidateAuthorityToActivatedCandidateAccount() {
        CandidatCompte candidate = new CandidatCompte();
        candidate.setEmail("candidate@example.test");
        candidate.setMotDePasse("encoded-candidate-password");
        var candidates = mock(CandidatCompteRepository.class);
        when(candidates.findByEmailIgnoreCase(candidate.getEmail())).thenReturn(Optional.of(candidate));

        UserDetails user = new CustomUserDetailsService(
            mock(CompteService.class), candidates, new BCryptPasswordEncoder(), "admin", "admin")
            .loadUserByUsername(candidate.getEmail());

        assertTrue(user.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_CANDIDAT")));
        assertTrue(user.isEnabled());
        assertEquals("encoded-candidate-password", user.getPassword());
    }
}
