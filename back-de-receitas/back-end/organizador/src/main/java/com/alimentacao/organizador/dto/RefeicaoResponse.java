package com.alimentacao.organizador.dto;

import com.alimentacao.organizador.entity.TipoRefeicao;

import java.time.LocalDate;

public record RefeicaoResponse(
        Long id,
        LocalDate data,
        TipoRefeicao tipoRefeicao,
        ReceitaResumoResponse receita
) {
}
