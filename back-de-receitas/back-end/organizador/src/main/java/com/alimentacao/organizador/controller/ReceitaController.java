
package com.alimentacao.organizador.controller;

import com.alimentacao.organizador.dto.ReceitaCadastroRequest;
import com.alimentacao.organizador.dto.ReceitaDetalheResponse;
import com.alimentacao.organizador.dto.ReceitaResumoResponse;
import com.alimentacao.organizador.dto.RegistrarReceitaRecenteRequest;
import com.alimentacao.organizador.service.ReceitaCadastroService;
import com.alimentacao.organizador.service.ReceitaRecenteService;
import com.alimentacao.organizador.service.ReceitaService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/receitas")
public class ReceitaController {

    private final ReceitaService receitaService;
    private final ReceitaCadastroService receitaCadastroService;
    private final ReceitaRecenteService receitaRecenteService;

    public ReceitaController(
            ReceitaService receitaService,
            ReceitaCadastroService receitaCadastroService,
            ReceitaRecenteService receitaRecenteService
    ) {
        this.receitaService = receitaService;
        this.receitaCadastroService = receitaCadastroService;
        this.receitaRecenteService = receitaRecenteService;
    }

    // Pesquisa receitas na Spoonacular.
    @GetMapping("/buscar")
    public String buscar(@RequestParam String nome) {
        return receitaService.buscarReceitas(nome);
    }

    // Explora receitas da Spoonacular por tipo.
    @GetMapping("/explorar")
    public String explorar(
            @RequestParam(required = false) String tipo,
            @RequestParam(defaultValue = "60") int quantidade
    ) {
        int limite = Math.max(1, Math.min(quantidade, 100));
        return receitaService.explorarReceitas(tipo, limite);
    }

    // Consulta detalhes de uma receita da Spoonacular.
    @GetMapping("/{id}")
    public String detalhes(@PathVariable int id) {
        return receitaService.buscarDetalhes(id);
    }

    // Cadastra uma receita pessoal no PostgreSQL.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReceitaResumoResponse cadastrar(
            @RequestBody ReceitaCadastroRequest dados,
            Authentication authentication
    ) {
        return receitaCadastroService.cadastrar(
                dados,
                authentication.getName()
        );
    }

    // Lista as receitas do usuário autenticado.
    @GetMapping("/minhas")
    public List<ReceitaDetalheResponse> listar(
            Authentication authentication
    ) {
        return receitaCadastroService.listar(
                authentication.getName()
        );
    }

    // Lista receitas cadastradas por todos os usuários.
    @GetMapping("/todas")
    public List<ReceitaDetalheResponse> listarTodas() {
        return receitaCadastroService.listarTodas();
    }

    // Registra uma receita no histórico de recentes.
    @PostMapping("/recentes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void registrarRecente(
            @RequestBody RegistrarReceitaRecenteRequest dados,
            Authentication authentication
    ) {
        receitaRecenteService.registrar(
                dados.receitaId(),
                authentication.getName()
        );
    }

    // Lista as cinco receitas recentes do usuário.
    @GetMapping("/recentes")
    public List<ReceitaResumoResponse> listarRecentes(
            Authentication authentication
    ) {
        return receitaRecenteService.listar(
                authentication.getName()
        );
    }
}
