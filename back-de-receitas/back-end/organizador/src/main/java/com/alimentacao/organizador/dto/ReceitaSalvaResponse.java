package com.alimentacao.organizador.dto;

import java.time.LocalDateTime;

public record ReceitaSalvaResponse(
        Long id,
        Long spoonacularId,
        String origem,
        String nome,
        String imagem,
        Integer tempoPreparo,
        Integer porcoes,
        LocalDateTime dataCriacao
) {}
