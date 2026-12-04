
package com.alimentacao.organizador.dto;

import java.util.List;

public record ReceitaDetalheResponse(
        Long id,
        String nome,
        String descricao,
        String categoria,
        String imagem,
        Integer tempoPreparo,
        Integer porcoes,
        List<IngredienteResponse> ingredientes,
        List<String> preparo
) {

    public record IngredienteResponse(
            String nome,
            String quantidade
    ) {
    }
}
