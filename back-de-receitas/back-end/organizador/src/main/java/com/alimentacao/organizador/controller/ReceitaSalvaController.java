package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.ReceitaSalvaResponse;
import com.alimentacao.organizador.service.ReceitaSalvaService;
import com.alimentacao.organizador.service.ReceitaSalvaService.ImportacaoResultado;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Controller separado para não mexer no ReceitaController do Caio.
@RestController
@RequestMapping("/api/receitas")
@CrossOrigin(origins = "http://localhost:5173")
public class ReceitaSalvaController {

    private final ReceitaSalvaService service;

    public ReceitaSalvaController(ReceitaSalvaService service) {
        this.service = service;
    }

    // Busca a receita no Spoonacular e salva no banco.
    // 201 quando é nova; 200 quando já estava salva.
    @PostMapping("/importar/{id}")
    public ResponseEntity<ReceitaSalvaResponse> importar(@PathVariable long id) {
        ImportacaoResultado resultado = service.importar(id);
        HttpStatus status = resultado.criada() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status).body(resultado.receita());
    }

    // Lista as receitas que estão no banco.
    @GetMapping("/salvas")
    public List<ReceitaSalvaResponse> listarSalvas() {
        return service.listar();
    }
}
