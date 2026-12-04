package com.alimentacao.organizador.dto;

public record MediaAvaliacaoResponse(

        Long receitaId,
        double media,
        int totalAvaliacoes

) {
}