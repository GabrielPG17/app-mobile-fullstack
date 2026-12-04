package com.alimentacao.organizador.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.alimentacao.organizador.dto.ObjetivoContagem;
import com.alimentacao.organizador.entity.Perfil;

public interface PerfilRepository extends JpaRepository<Perfil, Long> {

    Optional<Perfil> findByUsuarioId(Long usuarioId);

    Page<Perfil> findByUsuarioNomeContainingIgnoreCase(String nome, Pageable pageable);

    Page<Perfil> findByObjetivoIgnoreCase(String objetivo, Pageable pageable);

    Page<Perfil> findByObjetivoIgnoreCaseAndUsuarioNomeContainingIgnoreCase(
            String objetivo, String nome, Pageable pageable);

    Page<Perfil> findByCriadoEmBetween(Instant inicio, Instant fim, Pageable pageable);

    @Query("""
            select new com.alimentacao.organizador.dto.ObjetivoContagem(lower(p.objetivo), count(p))
            from Perfil p
            where p.objetivo is not null and p.objetivo <> ''
            group by lower(p.objetivo)
            order by count(p) desc
            """)
    List<ObjetivoContagem> contarPorObjetivo();
}