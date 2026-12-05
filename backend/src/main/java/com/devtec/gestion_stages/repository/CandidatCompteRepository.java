package com.devtec.gestion_stages.repository;

import com.devtec.gestion_stages.entity.CandidatCompte;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidatCompteRepository extends JpaRepository<CandidatCompte, Long> {

    Optional<CandidatCompte> findByEmailIgnoreCase(String email);

    Optional<CandidatCompte> findByActivationTokenHash(String activationTokenHash);
}
