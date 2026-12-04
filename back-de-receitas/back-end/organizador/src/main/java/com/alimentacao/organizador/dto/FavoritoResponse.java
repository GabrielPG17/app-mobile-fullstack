
package com.alimentacao.organizador.dto;

import java.time.LocalDateTime;

public record FavoritoResponse(
        Long id,
        Long receitaId,
        String nomeReceita,
        String imagem,
        LocalDateTime dataCriacao
) {
}
