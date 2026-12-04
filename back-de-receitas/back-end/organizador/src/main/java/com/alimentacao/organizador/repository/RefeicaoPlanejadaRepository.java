package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.RefeicaoPlanejada;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RefeicaoPlanejadaRepository extends JpaRepository<RefeicaoPlanejada, Long> {

    List<RefeicaoPlanejada> findByPlanoId(Long planoId);

    // Usado para bloquear a exclusão de receita que está em uso em algum plano (409).
    boolean existsByReceitaId(Long receitaId);
}
