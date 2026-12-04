package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.DetalheReceitaSpoonacular;
import com.alimentacao.organizador.dto.ReceitaSalvaResponse;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.repository.ReceitaRepository;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;

@Service
public class ReceitaSalvaService {

    private final ReceitaRepository repository;
    private final ReceitaService receitaService;
    private final ObjectMapper objectMapper;

    public ReceitaSalvaService(ReceitaRepository repository,
                               ReceitaService receitaService,
                               ObjectMapper objectMapper) {
        this.repository = repository;
        this.receitaService = receitaService;
        this.objectMapper = objectMapper;
    }

    // Se a receita já foi importada, devolve a existente em vez de salvar outra cópia.
    public ImportacaoResultado importar(long spoonacularId) {
        Optional<Receita> existente = repository.findBySpoonacularId(spoonacularId);
        if (existente.isPresent()) {
            return new ImportacaoResultado(toResponse(existente.get()), false);
        }

        String json = receitaService.buscarDetalhes((int) spoonacularId);
        DetalheReceitaSpoonacular detalhe = objectMapper.readValue(json, DetalheReceitaSpoonacular.class);

        Receita nova = Receita.importada(
                spoonacularId,
                detalhe.title(),
                detalhe.image(),
                detalhe.readyInMinutes(),
                detalhe.servings()
        );
        Receita salva = repository.save(nova);
        return new ImportacaoResultado(toResponse(salva), true);
    }

    public List<ReceitaSalvaResponse> listar() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    private ReceitaSalvaResponse toResponse(Receita r) {
        return new ReceitaSalvaResponse(
                r.getId(),
                r.getSpoonacularId(),
                r.getOrigem().name(),
                r.getNome(),
                r.getImagem(),
                r.getTempoPreparo(),
                r.getPorcoes(),
                r.getDataCriacao()
        );
    }

    public record ImportacaoResultado(ReceitaSalvaResponse receita, boolean criada) {}
}
