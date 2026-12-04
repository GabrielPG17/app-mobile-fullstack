
package com.alimentacao.organizador.dto;

public record AuthResponse(
        String token,
        String tipo,
        Long id,
        String nome,
        String email
) {}

