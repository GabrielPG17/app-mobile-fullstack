package com.alimentacao.organizador.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record PlanoRequest(
        @NotBlank @Size(max = 120) String nome,
        @NotNull LocalDate dataInicio,
        @NotNull LocalDate dataFim
) {
}
