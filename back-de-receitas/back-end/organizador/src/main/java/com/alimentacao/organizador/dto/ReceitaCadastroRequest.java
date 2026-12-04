
package com.alimentacao.organizador.dto;

import java.util.List;

public record ReceitaCadastroRequest(
        String nome,
        String descricao,
        String categoria,
        Integer tempoPreparo,
        Integer porcoes,
        String imagem,
        List<IngredienteRequest> ingredientes,
        List<String> preparo
) {
    public record IngredienteRequest(
            String nome,
            String quantidade
    ) {
    }
}
