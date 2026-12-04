package com.alimentacao.organizador.dto;

import com.alimentacao.organizador.entity.Perfil;

public record PerfilResumoResponse(
        Long id,
        String nome,
        String bio,
        String avatarUrl,
        String objetivo) {

    public static PerfilResumoResponse de(Perfil p) {
        return new PerfilResumoResponse(
                p.getId(),
                p.getUsuario().getNome(),
                p.getBio(),
                p.getAvatarUrl(),
                p.getObjetivo()
        );
    }
}