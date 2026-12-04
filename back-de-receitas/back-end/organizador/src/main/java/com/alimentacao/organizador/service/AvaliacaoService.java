
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.AvaliacaoRequest;
import com.alimentacao.organizador.dto.AvaliacaoResponse;
import com.alimentacao.organizador.dto.MediaAvaliacaoResponse;
import com.alimentacao.organizador.entity.Avaliacao;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.AvaliacaoRepository;
import com.alimentacao.organizador.repository.ReceitaRepository;
import com.alimentacao.organizador.security.UsuarioAtual;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AvaliacaoService {

    private final AvaliacaoRepository avaliacaoRepository;
    private final ReceitaRepository receitaRepository;
    private final UsuarioAtual usuarioAtual;

    public AvaliacaoService(
            AvaliacaoRepository avaliacaoRepository,
            ReceitaRepository receitaRepository,
            UsuarioAtual usuarioAtual
    ) {
        this.avaliacaoRepository = avaliacaoRepository;
        this.receitaRepository = receitaRepository;
        this.usuarioAtual = usuarioAtual;
    }

    // Cadastrar uma avaliação
    public AvaliacaoResponse cadastrar(
            Long receitaId,
            AvaliacaoRequest dados
    ) {

        Usuario usuario = usuarioAtual.obter();

        Receita receita = receitaRepository.findById(receitaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Receita não encontrada"
                ));

        boolean jaAvaliou = avaliacaoRepository
                .findByUsuarioIdAndReceitaId(
                        usuario.getId(),
                        receitaId
                )
                .isPresent();

        if (jaAvaliou) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Você já avaliou esta receita"
            );
        }

        Avaliacao avaliacao = new Avaliacao();

        avaliacao.setUsuario(usuario);
        avaliacao.setReceita(receita);
        avaliacao.setNota(dados.nota());
        avaliacao.setComentario(dados.comentario());
        avaliacao.setDataCriacao(LocalDateTime.now());

        Avaliacao salva = avaliacaoRepository.save(avaliacao);

        return converterParaResponse(salva);
    }

    // Listar avaliações de uma receita
    public List<AvaliacaoResponse> listarPorReceita(Long receitaId) {

        if (!receitaRepository.existsById(receitaId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Receita não encontrada"
            );
        }

        return avaliacaoRepository.findByReceitaId(receitaId)
                .stream()
                .map(this::converterParaResponse)
                .toList();
    }

    // Atualizar a avaliação do usuário autenticado
    public AvaliacaoResponse atualizarMinhaAvaliacao(
            Long receitaId,
            AvaliacaoRequest dados
    ) {

        Usuario usuario = usuarioAtual.obter();

        Avaliacao avaliacao = avaliacaoRepository
                .findByUsuarioIdAndReceitaId(
                        usuario.getId(),
                        receitaId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Você ainda não avaliou esta receita"
                ));

        avaliacao.setNota(dados.nota());
        avaliacao.setComentario(dados.comentario());

        Avaliacao atualizada = avaliacaoRepository.save(avaliacao);

        return converterParaResponse(atualizada);
    }

    // Excluir a avaliação do usuário autenticado
    public void excluirMinhaAvaliacao(Long receitaId) {

        Usuario usuario = usuarioAtual.obter();

        Avaliacao avaliacao = avaliacaoRepository
                .findByUsuarioIdAndReceitaId(
                        usuario.getId(),
                        receitaId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Avaliação não encontrada"
                ));

        avaliacaoRepository.delete(avaliacao);
    }

    // Calcular a média das avaliações de uma receita
    public MediaAvaliacaoResponse calcularMedia(Long receitaId) {

        if (!receitaRepository.existsById(receitaId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Receita não encontrada"
            );
        }

        List<Avaliacao> avaliacoes =
                avaliacaoRepository.findByReceitaId(receitaId);

        double media = avaliacoes.stream()
                .mapToInt(Avaliacao::getNota)
                .average()
                .orElse(0.0);

        media = Math.round(media * 100.0) / 100.0;

        return new MediaAvaliacaoResponse(
                receitaId,
                media,
                avaliacoes.size()
        );
    }

    // Converter entidade em DTO de resposta
    private AvaliacaoResponse converterParaResponse(
            Avaliacao avaliacao
    ) {

        return new AvaliacaoResponse(
                avaliacao.getId(),
                avaliacao.getReceita().getId(),
                avaliacao.getUsuario().getId(),
                avaliacao.getUsuario().getNome(),
                avaliacao.getNota(),
                avaliacao.getComentario(),
                avaliacao.getDataCriacao()
        );
    }
}
