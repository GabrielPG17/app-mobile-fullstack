
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.ReceitaResumoResponse;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.entity.ReceitaRecente;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.ReceitaRecenteRepository;
import com.alimentacao.organizador.repository.ReceitaRepository;
import com.alimentacao.organizador.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReceitaRecenteService {

    private final ReceitaRecenteRepository recenteRepository;
    private final ReceitaRepository receitaRepository;
    private final UsuarioRepository usuarioRepository;

    public ReceitaRecenteService(
            ReceitaRecenteRepository recenteRepository,
            ReceitaRepository receitaRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.recenteRepository = recenteRepository;
        this.receitaRepository = receitaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public void registrar(Long receitaId, String email) {

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Usuário não encontrado.")
                );

        Receita receita = receitaRepository.findById(receitaId)
                .orElseThrow(() ->
                        new RuntimeException("Receita não encontrada.")
                );

        LocalDateTime agora = LocalDateTime.now();

        ReceitaRecente recente = recenteRepository
                .findByUsuario_IdAndReceita_Id(usuario.getId(), receitaId)
                .orElseGet(() -> {
                    ReceitaRecente novo = new ReceitaRecente();
                    novo.setUsuario(usuario);
                    novo.setReceita(receita);
                    return novo;
                });

        recente.setDataAcesso(agora);

        recenteRepository.save(recente);
    }

    @Transactional(readOnly = true)
    public List<ReceitaResumoResponse> listar(String email) {

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Usuário não encontrado.")
                );

        return recenteRepository
                .findTop5ByUsuario_IdOrderByDataAcessoDesc(usuario.getId())
                .stream()
                .map(item -> {
                    Receita receita = item.getReceita();

                    return new ReceitaResumoResponse(
                            receita.getId(),
                            receita.getNome(),
                            receita.getImagem(),
                            receita.getTempoPreparo(),
                            receita.getPorcoes()
                    );
                })
                .toList();
    }
}
