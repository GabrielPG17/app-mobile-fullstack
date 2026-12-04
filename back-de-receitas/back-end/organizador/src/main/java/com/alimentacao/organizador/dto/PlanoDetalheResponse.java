package com.alimentacao.organizador.dto;

import java.time.LocalDate;
import java.util.List;

public record PlanoDetalheResponse(
        Long id,
        String nome,
        LocalDate dataInicio,
        LocalDate dataFim,
        List<RefeicaoResponse> refeicoes
) {
}
