
package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.AuthResponse;
import com.alimentacao.organizador.dto.CadastroRequest;
import com.alimentacao.organizador.dto.LoginRequest;
import com.alimentacao.organizador.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Cadastro de usuário
    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse cadastrar(
            @Valid @RequestBody CadastroRequest dados
    ) {
        return authService.cadastrar(dados);
    }

    // Login de usuário
    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest dados
    ) {
        return authService.login(dados);
    }
}
