
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.AuthResponse;
import com.alimentacao.organizador.dto.CadastroRequest;
import com.alimentacao.organizador.dto.LoginRequest;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.UsuarioRepository;
import com.alimentacao.organizador.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse cadastrar(CadastroRequest dados) {

        String email = dados.email().trim().toLowerCase(Locale.ROOT);

        if (!dados.senha().equals(dados.confirmarSenha())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "As senhas não coincidem"
            );
        }

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este e-mail já está cadastrado"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(dados.senha()));
        usuario.setRole(Usuario.Role.USER);

        Usuario salvo = usuarioRepository.save(usuario);

        return new AuthResponse(
                jwtService.gerarToken(salvo),
                "Bearer",
                salvo.getId(),
                salvo.getNome(),
                salvo.getEmail()
        );
    }

    public AuthResponse login(LoginRequest dados) {

        String email = dados.email().trim().toLowerCase(Locale.ROOT);

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "E-mail ou senha incorretos"
                ));

        if (!passwordEncoder.matches(dados.senha(), usuario.getSenha())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "E-mail ou senha incorretos"
            );
        }

        return new AuthResponse(
                jwtService.gerarToken(usuario),
                "Bearer",
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail()
        );
    }
}
