package com.alimentacao.organizador.dto;

import java.time.LocalDate;

public record PlanoResponse(
        Long id,
        String nome,
        LocalDate dataInicio,
        LocalDate dataFim
) {
}
