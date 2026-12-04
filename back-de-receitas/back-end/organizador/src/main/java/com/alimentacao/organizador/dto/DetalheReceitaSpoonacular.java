package com.alimentacao.organizador.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// Campos que vêm da API do Spoonacular em /recipes/{id}/information.
// Os demais campos da resposta são ignorados.
@JsonIgnoreProperties(ignoreUnknown = true)
public record DetalheReceitaSpoonacular(
        Long id,
        String title,
        String image,
        Integer readyInMinutes,
        Integer servings
) {}
