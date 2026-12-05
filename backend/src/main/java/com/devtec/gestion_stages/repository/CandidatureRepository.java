package com.devtec.gestion_stages.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.devtec.gestion_stages.entity.Candidature;
import com.devtec.gestion_stages.entity.enums.StatutCandidature;

public interface CandidatureRepository extends JpaRepository<Candidature, Long> {

    List<Candidature> findByCandidatCompte_IdAndStatutOrderByDateCandidatureDesc(
        Long candidatCompteId, StatutCandidature statut);

    List<Candidature> findByStatut(StatutCandidature statut);

    List<Candidature> findByStatutAndConventionStageIsNull(StatutCandidature statut);

    List<Candidature> findByProjetStageId(Long projetStageId);

    List<Candidature> findByNiveauEtudesId(Long niveauEtudesId);

    List<Candidature> findByEmail(String email);

    List<Candidature> findByProjetStageMentorCompteLogin(String login);

    @Query(value = """
        select c.id
        from dbo.candidatures c
        inner join dbo.projets_stage p on p.id = c.projet_stage_id
        where (:search = '' or lower(c.nom_candidat) like lower(concat('%', :search, '%'))
            or lower(c.email) like lower(concat('%', :search, '%'))
            or lower(p.titre) like lower(concat('%', :search, '%')))
          and (:statut is null or c.statut = :statut)
          and (:projetStageId is null or c.projet_stage_id = :projetStageId)
          and (:mentorLogin is null or exists (
              select 1 from dbo.mentors m
              inner join dbo.comptes cp on cp.mentor_id = m.id
              where m.id = p.mentor_id and cp.login = :mentorLogin
          ))
        order by
          case
            when coalesce((select sum(cp2.poids) from dbo.competences_projet cp2
                where cp2.projet_stage_id = p.id), 0) = 0 then 0
            else coalesce((select sum(cp3.poids)
                from dbo.competences_projet cp3
                inner join dbo.candidature_competence cc
                  on cc.competence_id = cp3.competence_id and cc.candidature_id = c.id
                where cp3.projet_stage_id = p.id), 0)
              / nullif((select sum(cp4.poids) from dbo.competences_projet cp4
                where cp4.projet_stage_id = p.id), 0)
          end desc,
          c.id asc
        """,
        countQuery = """
        select count(*)
        from dbo.candidatures c
        inner join dbo.projets_stage p on p.id = c.projet_stage_id
        where (:search = '' or lower(c.nom_candidat) like lower(concat('%', :search, '%'))
            or lower(c.email) like lower(concat('%', :search, '%'))
            or lower(p.titre) like lower(concat('%', :search, '%')))
          and (:statut is null or c.statut = :statut)
          and (:projetStageId is null or c.projet_stage_id = :projetStageId)
          and (:mentorLogin is null or exists (
              select 1 from dbo.mentors m
              inner join dbo.comptes cp on cp.mentor_id = m.id
              where m.id = p.mentor_id and cp.login = :mentorLogin
          ))
        """,
        nativeQuery = true)
    Page<Long> findPageIdsByScore(
        @Param("search") String search,
        @Param("statut") String statut,
        @Param("projetStageId") Long projetStageId,
        @Param("mentorLogin") String mentorLogin,
        Pageable pageable
    );
}
