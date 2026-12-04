package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.AvaliacaoRequest;
import com.alimentacao.organizador.dto.AvaliacaoResponse;
import com.alimentacao.organizador.dto.MediaAvaliacaoResponse;
import com.alimentacao.organizador.service.AvaliacaoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/receitas/{receitaId}/avaliacoes")
public class AvaliacaoController {

    private final AvaliacaoService avaliacaoService;

    public AvaliacaoController(AvaliacaoService avaliacaoService) {
        this.avaliacaoService = avaliacaoService;
    }

    @PostMapping
    public ResponseEntity<AvaliacaoResponse> cadastrar(
            @PathVariable Long receitaId,
            @Valid @RequestBody AvaliacaoRequest dados
    ) {

        AvaliacaoResponse resposta =
                avaliacaoService.cadastrar(receitaId, dados);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(resposta);
    }

    @GetMapping
    public ResponseEntity<List<AvaliacaoResponse>> listar(
            @PathVariable Long receitaId
    ) {

        return ResponseEntity.ok(
                avaliacaoService.listarPorReceita(receitaId)
        );
    }

    @PutMapping("/minha")
    public ResponseEntity<AvaliacaoResponse> atualizar(
            @PathVariable Long receitaId,
            @Valid @RequestBody AvaliacaoRequest dados
    ) {

        return ResponseEntity.ok(
                avaliacaoService.atualizarMinhaAvaliacao(
                        receitaId,
                        dados
                )
        );
    }

    @DeleteMapping("/minha")
    public ResponseEntity<Void> excluir(
            @PathVariable Long receitaId
    ) {

        avaliacaoService.excluirMinhaAvaliacao(receitaId);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/media")
    public ResponseEntity<MediaAvaliacaoResponse> media(
            @PathVariable Long receitaId
    ) {

        return ResponseEntity.ok(
                avaliacaoService.calcularMedia(receitaId)
        );
    }
}