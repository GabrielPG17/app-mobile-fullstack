package com.alimentacao.organizador.security;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.entity.Usuario.Role;
import com.alimentacao.organizador.exception.PerfilAcessoNegadoException;
import com.alimentacao.organizador.exception.UsuarioNaoAutenticadoException;
import com.alimentacao.organizador.repository.UsuarioRepository;

@Component
public class UsuarioAtual {

    private final UsuarioRepository usuarios;

    public UsuarioAtual(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    public Usuario obter() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()
                || auth instanceof AnonymousAuthenticationToken) {
            throw new UsuarioNaoAutenticadoException("É preciso estar autenticado.");
        }

        String email = auth.getName();

        if (email == null || email.isBlank()) {
            throw new UsuarioNaoAutenticadoException("Usuário do token não foi encontrado.");
        }

        return usuarios.findByEmail(email)
                .orElseThrow(() -> new UsuarioNaoAutenticadoException(
                        "Usuário do token não foi encontrado."));
    }

    public Usuario exigirAdmin() {
        Usuario usuario = obter();

        if (usuario.getRole() != Role.ADMIN) {
            throw new PerfilAcessoNegadoException(
                    "Apenas administradores podem executar esta operação.");
        }

        return usuario;
    }
}