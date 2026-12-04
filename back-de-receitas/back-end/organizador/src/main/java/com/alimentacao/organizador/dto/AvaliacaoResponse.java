package com.alimentacao.organizador.dto;

import java.time.LocalDateTime;

public record AvaliacaoResponse(

        Long id,
        Long receitaId,
        Long usuarioId,
        String nomeUsuario,
        Integer nota,
        String comentario,
        LocalDateTime dataCriacao

) {
}