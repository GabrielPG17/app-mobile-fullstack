
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.AlterarSenhaRequest;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.UsuarioRepository;
import com.alimentacao.organizador.security.UsuarioAtual;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ContaService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioAtual usuarioAtual;

    public ContaService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            UsuarioAtual usuarioAtual
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.usuarioAtual = usuarioAtual;
    }

    @Transactional
    public void alterarSenha(AlterarSenhaRequest dados) {

        Usuario usuario = usuarioAtual.obter();

        if (!passwordEncoder.matches(
                dados.senhaAtual(),
                usuario.getSenha()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A senha atual está incorreta."
            );
        }

        if (!dados.novaSenha().equals(dados.confirmarSenha())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A confirmação não corresponde à nova senha."
            );
        }

        if (passwordEncoder.matches(
                dados.novaSenha(),
                usuario.getSenha()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A nova senha precisa ser diferente da atual."
            );
        }

        usuario.setSenha(passwordEncoder.encode(dados.novaSenha()));

        usuarioRepository.save(usuario);
    }
}
