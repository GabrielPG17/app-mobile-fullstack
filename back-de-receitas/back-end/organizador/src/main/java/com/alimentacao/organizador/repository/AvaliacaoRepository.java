package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.Avaliacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AvaliacaoRepository extends JpaRepository<Avaliacao, Long> {

    List<Avaliacao> findByReceitaId(Long receitaId);

    // Uma avaliação por usuário e receita.
    Optional<Avaliacao> findByUsuarioIdAndReceitaId(Long usuarioId, Long receitaId);
}
