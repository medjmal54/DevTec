package com.devtec.gestion_stages.dto;

import com.devtec.gestion_stages.entity.enums.StatutTache;
import jakarta.validation.constraints.NotNull;

public record TacheStatusRequest(@NotNull StatutTache statut) {}
