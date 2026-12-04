
package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.AlterarSenhaRequest;
import com.alimentacao.organizador.service.ContaService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conta")
public class ContaController {

    private final ContaService contaService;

    public ContaController(ContaService contaService) {
        this.contaService = contaService;
    }

    @PostMapping("/alterar-senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(
            @Valid @RequestBody AlterarSenhaRequest dados
    ) {
        contaService.alterarSenha(dados);
    }
}
