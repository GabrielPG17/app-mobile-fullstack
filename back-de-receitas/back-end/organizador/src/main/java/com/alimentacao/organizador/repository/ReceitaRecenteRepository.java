
package com.alimentacao.organizador.repository;

import com.alimentacao.organizador.entity.ReceitaRecente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReceitaRecenteRepository
        extends JpaRepository<ReceitaRecente, Long> {

    Optional<ReceitaRecente> findByUsuario_IdAndReceita_Id(
            Long usuarioId,
            Long receitaId
    );

    List<ReceitaRecente> findTop5ByUsuario_IdOrderByDataAcessoDesc(
            Long usuarioId
    );
}
