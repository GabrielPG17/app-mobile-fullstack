package com.alimentacao.organizador.dto;

import com.alimentacao.organizador.entity.TipoRefeicao;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record RefeicaoRequest(
        @NotNull Long receitaId,
        @NotNull LocalDate data,
        @NotNull TipoRefeicao tipoRefeicao
) {
}
