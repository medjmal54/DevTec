package com.devtec.gestion_stages.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.devtec.gestion_stages.entity.Compte;

public interface CompteRepository extends JpaRepository<Compte, Long> {

    Optional<Compte> findByLogin(String login);

    long countByAgentRHIsNotNull();

    @Query("""
        select c from Compte c
        left join c.mentor m
        left join c.agentRH a
        where lower(c.login) like :pattern
           or lower(coalesce(m.nom, '')) like :pattern
           or lower(coalesce(a.nom, '')) like :pattern
           or ('mentor' like :pattern and m.id is not null)
           or ('agent rh' like :pattern and a.id is not null)
           or ('agent_rh' like :pattern and a.id is not null)
        """)
    Page<Compte> findManagedPage(@Param("pattern") String pattern, Pageable pageable);
}
