
package com.alimentacao.organizador.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class ReceitaService {

    private final RestClient restClient;

    public ReceitaService(@Value("${spoonacular.apikey}") String apiKey) {
        this.restClient = RestClient.builder()
                .baseUrl("https://api.spoonacular.com")
                .defaultHeader("x-api-key", apiKey)
                .build();
    }

    public String buscarReceitas(String nome) {
        return restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/recipes/complexSearch")
                        .queryParam("query", nome)
                        .queryParam("language", "pt")
                        .build())
                .retrieve()
                .body(String.class);
    }

    public String buscarDetalhes(int id) {
        return restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/recipes/{id}/information")
                        .queryParam("language", "pt")
                        .build(id))
                .retrieve()
                .body(String.class);
    }

    public String explorarReceitas(String tipo, int quantidade) {
        return restClient.get()
                .uri(uriBuilder -> {
                    var builder = uriBuilder
                            .path("/recipes/complexSearch")
                            .queryParam("number", quantidade)
                            .queryParam("language", "pt");

                    if (tipo != null && !tipo.isBlank()) {
                        builder.queryParam("type", tipo);
                    }

                    return builder.build();
                })
                .retrieve()
                .body(String.class);
    }
}
