package com.devtec.gestion_stages.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.devtec.gestion_stages.entity.ProjetStage;
import com.devtec.gestion_stages.entity.enums.StatutProjet;
import java.time.LocalDate;

public interface ProjetStageRepository extends JpaRepository<ProjetStage, Long> {

    List<ProjetStage> findByMentorId(Long mentorId);

    List<ProjetStage> findByMentorCompteLogin(String login);

    List<ProjetStage> findByStatutOrderByIdAsc(StatutProjet statut);

    boolean existsByMentorId(Long mentorId);

    @Query("""
        select p from ProjetStage p
        where (:search = '' or lower(p.titre) like lower(concat('%', :search, '%'))
            or lower(coalesce(p.objectifs, '')) like lower(concat('%', :search, '%')))
          and (:mentorLogin is null or p.mentor.compte.login = :mentorLogin)
          and (:period = 'all'
            or (:period = 'active' and p.dateDebut <= :today and p.dateFin >= :today)
            or (:period = 'finished' and
                (p.dateDebut is null or p.dateFin is null or p.dateDebut > :today or p.dateFin < :today)))
        """)
    Page<ProjetStage> findPage(
        @Param("search") String search,
        @Param("mentorLogin") String mentorLogin,
        @Param("period") String period,
        @Param("today") LocalDate today,
        Pageable pageable
    );
}
