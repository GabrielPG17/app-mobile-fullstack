
package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.FavoritoResponse;
import com.alimentacao.organizador.service.FavoritoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favoritos")
public class FavoritoController {

    private final FavoritoService favoritoService;

    public FavoritoController(FavoritoService favoritoService) {
        this.favoritoService = favoritoService;
    }

    // Adicionar receita aos favoritos
    @PostMapping("/{receitaId}")
    public ResponseEntity<FavoritoResponse> adicionar(
            @PathVariable Long receitaId
    ) {
        FavoritoResponse favorito =
                favoritoService.adicionar(receitaId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(favorito);
    }

    // Listar favoritos do usuário autenticado
    @GetMapping
    public ResponseEntity<List<FavoritoResponse>> listar() {

        return ResponseEntity.ok(
                favoritoService.listar()
        );
    }

    // Remover receita dos favoritos
    @DeleteMapping("/{receitaId}")
    public ResponseEntity<Void> remover(
            @PathVariable Long receitaId
    ) {
        favoritoService.remover(receitaId);

        return ResponseEntity.noContent().build();
    }

    // Verificar se uma receita está favoritada
    @GetMapping("/verificar/{receitaId}")
    public ResponseEntity<Map<String, Boolean>> verificar(
            @PathVariable Long receitaId
    ) {
        boolean favorito =
                favoritoService.verificar(receitaId);

        return ResponseEntity.ok(
                Map.of("favorito", favorito)
        );
    }
}
