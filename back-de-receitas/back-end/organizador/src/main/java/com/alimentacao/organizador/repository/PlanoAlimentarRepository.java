package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.PlanoAlimentar;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlanoAlimentarRepository extends JpaRepository<PlanoAlimentar, Long> {

    List<PlanoAlimentar> findByUsuarioId(Long usuarioId);

    // Usado para garantir que o usuário só acesse os próprios planos.
    Optional<PlanoAlimentar> findByIdAndUsuarioId(Long id, Long usuarioId);
}
