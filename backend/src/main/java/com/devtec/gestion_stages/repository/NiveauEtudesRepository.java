package com.devtec.gestion_stages.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.devtec.gestion_stages.entity.NiveauEtudes;

public interface NiveauEtudesRepository extends JpaRepository<NiveauEtudes, Long> {

    List<NiveauEtudes> findByNiveau(String niveau);

    Page<NiveauEtudes> findByNiveauContainingIgnoreCase(String niveau, Pageable pageable);
}
