package com.alimentacao.organizador.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.alimentacao.organizador.dto.ObjetivoContagem;
import com.alimentacao.organizador.dto.PerfilRequest;
import com.alimentacao.organizador.dto.PerfilResponse;
import com.alimentacao.organizador.dto.PerfilResumoResponse;
import com.alimentacao.organizador.service.PerfilService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class PerfilController {

    private final PerfilService service;

    public PerfilController(PerfilService service) {
        this.service = service;
    }

    @GetMapping("/perfil/me")
    public PerfilResponse meuPerfil() {
        return service.obterMeuPerfil();
    }

    @PutMapping("/perfil/me")
    public PerfilResponse atualizar(@Valid @RequestBody PerfilRequest dados) {
        return service.atualizarMeuPerfil(dados);
    }

    @GetMapping("/perfis/{id}")
    public PerfilResumoResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/perfis")
    public PagedModel<PerfilResumoResponse> listar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String objetivo,
            @PageableDefault(size = 10, sort = "nome") Pageable pageable) {

        return new PagedModel<>(service.listar(nome, objetivo, pageable));
    }

    @GetMapping("/perfis/periodo")
    public PagedModel<PerfilResumoResponse> porPeriodo(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
            @PageableDefault(size = 10, sort = "criadoEm") Pageable pageable) {

        return new PagedModel<>(service.listarPorPeriodo(de, ate, pageable));
    }

    @GetMapping("/perfis/estatisticas")
    public List<ObjetivoContagem> estatisticas() {
        return service.estatisticasPorObjetivo();
    }

    @DeleteMapping("/perfis/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}