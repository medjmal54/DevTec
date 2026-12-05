package com.devtec.gestion_stages.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "candidat_comptes")
@Getter
@Setter
@NoArgsConstructor
public class CandidatCompte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String nom;

    private String motDePasse;

    @Column(length = 64)
    private String activationTokenHash;

    private Instant activationTokenExpiresAt;

    @OneToMany(mappedBy = "candidatCompte")
    private List<Candidature> candidatures = new ArrayList<>();
}
