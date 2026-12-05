package com.devtec.gestion_stages.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Sort;

import com.devtec.gestion_stages.entity.Tache;

public interface TacheRepository extends JpaRepository<Tache, Long> {

    List<Tache> findByProjetStageId(Long projetStageId);

    List<Tache> findByProjetStageIdAndCandidatureIsNull(Long projetStageId);

    List<Tache> findByCandidatureId(Long candidatureId, Sort sort);

    List<Tache> findByCandidature_CandidatCompte_EmailIgnoreCase(String email, Sort sort);

    boolean existsByParentTacheId(Long parentTacheId);
}
