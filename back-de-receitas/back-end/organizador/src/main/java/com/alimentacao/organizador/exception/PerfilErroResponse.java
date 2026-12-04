package com.alimentacao.organizador.exception;

import java.time.Instant;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record PerfilErroResponse(
        Instant timestamp,
        int status,
        String erro,
        String mensagem,
        String caminho,
        Map<String, String> campos) {

    public static PerfilErroResponse de(
            int status,
            String erro,
            String mensagem,
            String caminho,
            Map<String, String> campos) {

        return new PerfilErroResponse(
                Instant.now(),
                status,
                erro,
                mensagem,
                caminho,
                campos
        );
    }
}