package com.alimentacao.organizador.dto;

public record ReceitaResumoResponse(
        Long id,
        String nome,
        String imagem,
        Integer tempoPreparo,
        Integer porcoes
) {
}
