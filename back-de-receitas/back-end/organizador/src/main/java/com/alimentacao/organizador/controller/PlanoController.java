
package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.PlanoDetalheResponse;
import com.alimentacao.organizador.dto.PlanoRequest;
import com.alimentacao.organizador.dto.PlanoResponse;
import com.alimentacao.organizador.dto.RefeicaoRequest;
import com.alimentacao.organizador.dto.RefeicaoResponse;
import com.alimentacao.organizador.service.PlanoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planos")
@CrossOrigin(origins = "http://localhost:5173")
public class PlanoController {

    private final PlanoService service;

    public PlanoController(PlanoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlanoResponse criar(
            @Valid @RequestBody PlanoRequest req,
            Authentication authentication) {
        return service.criar(req, authentication.getName());
    }

    @GetMapping
    public List<PlanoResponse> listar(Authentication authentication) {
        return service.listar(authentication.getName());
    }

    @GetMapping("/{id}")
    public PlanoDetalheResponse buscar(
            @PathVariable Long id,
            Authentication authentication) {
        return service.buscar(id, authentication.getName());
    }

    @PostMapping("/{id}/refeicoes")
    @ResponseStatus(HttpStatus.CREATED)
    public RefeicaoResponse adicionarRefeicao(
            @PathVariable Long id,
            @Valid @RequestBody RefeicaoRequest req,
            Authentication authentication) {
        return service.adicionarRefeicao(id, req, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Long id,
            Authentication authentication) {
        service.excluir(id, authentication.getName());
    }

    @DeleteMapping("/{id}/refeicoes/{refeicaoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerRefeicao(
            @PathVariable Long id,
            @PathVariable Long refeicaoId,
            Authentication authentication) {
        service.removerRefeicao(id, refeicaoId, authentication.getName());
    }
}

