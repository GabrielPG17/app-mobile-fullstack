package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.Favorito;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoritoRepository extends JpaRepository<Favorito, Long> {

    List<Favorito> findByUsuarioId(Long usuarioId);

    Optional<Favorito> findByUsuarioIdAndReceitaId(Long usuarioId, Long receitaId);

    // Contador de favoritos da receita (sem expor quem favoritou).
    long countByReceitaId(Long receitaId);
}
