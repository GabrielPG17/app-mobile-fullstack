package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.Receita;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReceitaRepository extends JpaRepository<Receita, Long> {

    Optional<Receita> findBySpoonacularId(Long spoonacularId);
}
