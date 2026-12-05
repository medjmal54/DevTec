package com.devtec.gestion_stages.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.devtec.gestion_stages.security.JwtAuthenticationFilter;
import com.devtec.gestion_stages.security.JwtCookieService;
import com.devtec.gestion_stages.security.JwtTokenProvider;
import com.devtec.gestion_stages.service.CustomUserDetailsService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtTokenProvider tokenProvider;
    private final CustomUserDetailsService userDetailsService;
    private final JwtCookieService jwtCookieService;
    private final List<String> allowedOrigins;

    public SecurityConfig(
            JwtTokenProvider tokenProvider,
            CustomUserDetailsService userDetailsService,
            JwtCookieService jwtCookieService,
            @Value("${app.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000}") List<String> allowedOrigins) {
        this.tokenProvider = tokenProvider;
        this.userDetailsService = userDetailsService;
        this.jwtCookieService = jwtCookieService;
        this.allowedOrigins = allowedOrigins;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/logout").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/candidate/activate").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/register").hasRole("ACTOR")
                .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/candidatures").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/projets-stage/public").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/projets-stage").hasRole("MENTOR")
                .requestMatchers(HttpMethod.PUT, "/api/projets-stage/**").hasRole("MENTOR")
                .requestMatchers(HttpMethod.DELETE, "/api/projets-stage/**").hasRole("MENTOR")
                .requestMatchers(HttpMethod.PATCH, "/api/projets-stage/*/validate").hasRole("AGENT_RH")
                .requestMatchers(HttpMethod.PATCH, "/api/projets-stage/*/annuler").hasRole("AGENT_RH")
                .requestMatchers(HttpMethod.GET, "/api/candidatures/mentor/page").hasRole("MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/projets-stage/mentor").hasRole("MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/projets-stage/mentor/page").hasRole("MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/projets-stage/mentor/**").hasRole("AGENT_RH")
                .requestMatchers(HttpMethod.GET, "/api/projets-stage", "/api/projets-stage/*", "/api/projets-stage/page").hasRole("AGENT_RH")
                .requestMatchers(HttpMethod.GET, "/api/niveaux-etudes/**", "/api/competences/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/candidatures/mentor").hasRole("MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/taches/candidat").hasRole("CANDIDAT")
                .requestMatchers(HttpMethod.PATCH, "/api/taches/*/statut").hasAnyRole("CANDIDAT", "MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/taches/candidature/*").hasRole("MENTOR")
                .requestMatchers(HttpMethod.POST, "/api/taches/candidature/*").hasRole("MENTOR")
                .requestMatchers(HttpMethod.PUT, "/api/taches/*").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers(HttpMethod.DELETE, "/api/taches/*").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers("/api/taches/**").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers("/api/candidatures/**").hasRole("AGENT_RH")
                .requestMatchers("/api/conventions/**").hasRole("AGENT_RH")
                .requestMatchers("/api/comptes/**").hasRole("ACTOR")
                .requestMatchers("/api/mentors/**", "/api/agents-rh/**").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers(HttpMethod.GET, "/api/competences/**", "/api/niveaux-etudes/**").permitAll()
                .requestMatchers("/api/competences/**", "/api/niveaux-etudes/**").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers("/api/taches/**").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers("/api/projets-stage/**").hasAnyRole("AGENT_RH", "MENTOR")
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll()
            )
            .addFilterBefore(new JwtAuthenticationFilter(tokenProvider, userDetailsService, jwtCookieService),
                           UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With", "cache-control"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

}
