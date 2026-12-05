package com.devtec.gestion_stages.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.devtec.gestion_stages.entity.Mentor;

public interface MentorRepository extends JpaRepository<Mentor, Long> {
    Optional<Mentor> findByCompte_Login(String login);

    Page<Mentor> findByNomContainingIgnoreCaseOrSpecialiteContainingIgnoreCase(
        String nom, String specialite, Pageable pageable);
}
