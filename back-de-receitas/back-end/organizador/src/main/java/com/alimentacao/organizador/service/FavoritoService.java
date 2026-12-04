
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.FavoritoResponse;
import com.alimentacao.organizador.entity.Favorito;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.FavoritoRepository;
import com.alimentacao.organizador.repository.ReceitaRepository;
import com.alimentacao.organizador.security.UsuarioAtual;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FavoritoService {

    private final FavoritoRepository favoritoRepository;
    private final ReceitaRepository receitaRepository;
    private final UsuarioAtual usuarioAtual;

    public FavoritoService(
            FavoritoRepository favoritoRepository,
            ReceitaRepository receitaRepository,
            UsuarioAtual usuarioAtual
    ) {
        this.favoritoRepository = favoritoRepository;
        this.receitaRepository = receitaRepository;
        this.usuarioAtual = usuarioAtual;
    }

    @Transactional
    public FavoritoResponse adicionar(Long receitaId) {

        Usuario usuario = usuarioAtual.obter();

        Receita receita = receitaRepository.findById(receitaId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Receita não encontrada."));

        if (favoritoRepository
                .findByUsuarioIdAndReceitaId(usuario.getId(), receitaId)
                .isPresent()) {

            throw new IllegalArgumentException(
                    "Essa receita já está nos seus favoritos."
            );
        }

        Favorito favorito = new Favorito();
        favorito.setUsuario(usuario);
        favorito.setReceita(receita);
        favorito.setDataCriacao(LocalDateTime.now());

        Favorito salvo = favoritoRepository.save(favorito);

        return converter(salvo);
    }

    @Transactional(readOnly = true)
    public List<FavoritoResponse> listar() {

        Usuario usuario = usuarioAtual.obter();

        return favoritoRepository.findByUsuarioId(usuario.getId())
                .stream()
                .map(this::converter)
                .toList();
    }

    @Transactional
    public void remover(Long receitaId) {

        Usuario usuario = usuarioAtual.obter();

        Favorito favorito = favoritoRepository
                .findByUsuarioIdAndReceitaId(usuario.getId(), receitaId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Favorito não encontrado."
                        ));

        favoritoRepository.delete(favorito);
    }

    @Transactional(readOnly = true)
    public boolean verificar(Long receitaId) {

        Usuario usuario = usuarioAtual.obter();

        return favoritoRepository
                .findByUsuarioIdAndReceitaId(usuario.getId(), receitaId)
                .isPresent();
    }

    private FavoritoResponse converter(Favorito favorito) {

        Receita receita = favorito.getReceita();

        return new FavoritoResponse(
                favorito.getId(),
                receita.getId(),
                receita.getNome(),
                receita.getImagem(),
                favorito.getDataCriacao()
        );
    }
}

