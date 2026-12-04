package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.ReceitaIngrediente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReceitaIngredienteRepository extends JpaRepository<ReceitaIngrediente, Long> {

    List<ReceitaIngrediente> findByReceitaId(Long receitaId);

    boolean existsByIngredienteId(Long ingredienteId);
}
