package com.alimentacao.organizador.dto;

import java.time.Instant;
import java.time.LocalDate;

import com.alimentacao.organizador.entity.Perfil;

public record PerfilResponse(
        Long id,
        Long usuarioId,
        String nome,
        String email,
        String role,
        String bio,
        String avatarUrl,
        LocalDate dataNascimento,
        String objetivo,
        String preferencias,
        Instant criadoEm,
        Instant atualizadoEm) {

    public static PerfilResponse de(Perfil p) {
        return new PerfilResponse(
                p.getId(),
                p.getUsuario().getId(),
                p.getUsuario().getNome(),
                p.getUsuario().getEmail(),
                p.getUsuario().getRole().name(),
                p.getBio(),
                p.getAvatarUrl(),
                p.getDataNascimento(),
                p.getObjetivo(),
                p.getPreferencias(),
                p.getCriadoEm(),
                p.getAtualizadoEm()
        );
    }
}