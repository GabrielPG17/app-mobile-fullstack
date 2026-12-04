package com.alimentacao.organizador.service;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.alimentacao.organizador.dto.ObjetivoContagem;
import com.alimentacao.organizador.dto.PerfilRequest;
import com.alimentacao.organizador.dto.PerfilResponse;
import com.alimentacao.organizador.dto.PerfilResumoResponse;
import com.alimentacao.organizador.entity.Perfil;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.exception.PerfilNaoEncontradoException;
import com.alimentacao.organizador.repository.PerfilRepository;
import com.alimentacao.organizador.security.UsuarioAtual;

@Service
public class PerfilService {

    private static final int TAMANHO_MAXIMO_PAGINA = 50;

    private final PerfilRepository repository;
    private final UsuarioAtual usuarioAtual;

    public PerfilService(PerfilRepository repository, UsuarioAtual usuarioAtual) {
        this.repository = repository;
        this.usuarioAtual = usuarioAtual;
    }

    @Transactional
    public PerfilResponse obterMeuPerfil() {
        return PerfilResponse.de(obterOuCriar(usuarioAtual.obter()));
    }

    @Transactional
    public PerfilResponse atualizarMeuPerfil(PerfilRequest dados) {
        Usuario usuario = usuarioAtual.obter();
        Perfil perfil = obterOuCriar(usuario);

        usuario.setNome(dados.nome().trim());
        perfil.setBio(vazioParaNulo(dados.bio()));
        perfil.setAvatarUrl(vazioParaNulo(dados.avatarUrl()));
        perfil.setDataNascimento(dados.dataNascimento());
        perfil.setObjetivo(vazioParaNulo(dados.objetivo()));
        perfil.setPreferencias(vazioParaNulo(dados.preferencias()));

        return PerfilResponse.de(repository.save(perfil));
    }

    @Transactional(readOnly = true)
    public PerfilResumoResponse buscarPorId(Long id) {
        return repository.findById(id)
                .map(PerfilResumoResponse::de)
                .orElseThrow(() -> new PerfilNaoEncontradoException(
                        "Perfil " + id + " não encontrado."));
    }

    @Transactional(readOnly = true)
    public Page<PerfilResumoResponse> listar(
            String nome, String objetivo, Pageable pageable) {

        Pageable p = prepararPagina(pageable);
        boolean temNome = nome != null && !nome.isBlank();
        boolean temObjetivo = objetivo != null && !objetivo.isBlank();
        Page<Perfil> pagina;

        if (temNome && temObjetivo) {
            pagina = repository.findByObjetivoIgnoreCaseAndUsuarioNomeContainingIgnoreCase(
                    objetivo.trim(), nome.trim(), p);
        } else if (temNome) {
            pagina = repository.findByUsuarioNomeContainingIgnoreCase(nome.trim(), p);
        } else if (temObjetivo) {
            pagina = repository.findByObjetivoIgnoreCase(objetivo.trim(), p);
        } else {
            pagina = repository.findAll(p);
        }

        return pagina.map(PerfilResumoResponse::de);
    }

    @Transactional(readOnly = true)
    public Page<PerfilResumoResponse> listarPorPeriodo(
            LocalDate de, LocalDate ate, Pageable pageable) {

        if (de.isAfter(ate)) {
            throw new IllegalArgumentException(
                    "A data inicial não pode ser depois da data final.");
        }

        return repository.findByCriadoEmBetween(
                de.atStartOfDay(ZoneOffset.UTC).toInstant(),
                ate.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant(),
                prepararPagina(pageable)
        ).map(PerfilResumoResponse::de);
    }

    @Transactional(readOnly = true)
    public List<ObjetivoContagem> estatisticasPorObjetivo() {
        usuarioAtual.exigirAdmin();
        return repository.contarPorObjetivo();
    }

    @Transactional
    public void excluir(Long id) {
        usuarioAtual.exigirAdmin();

        if (!repository.existsById(id)) {
            throw new PerfilNaoEncontradoException(
                    "Perfil " + id + " não encontrado.");
        }

        repository.deleteById(id);
    }

    private Perfil obterOuCriar(Usuario usuario) {
        return repository.findByUsuarioId(usuario.getId())
                .orElseGet(() -> repository.save(new Perfil(usuario)));
    }

    private Pageable prepararPagina(Pageable pageable) {
        List<Sort.Order> ordens = pageable.getSort().stream()
                .map(o -> o.getProperty().equals("nome")
                        ? new Sort.Order(o.getDirection(), "usuario.nome")
                        : o)
                .toList();

        return PageRequest.of(
                pageable.getPageNumber(),
                Math.min(pageable.getPageSize(), TAMANHO_MAXIMO_PAGINA),
                Sort.by(ordens)
        );
    }

    private static String vazioParaNulo(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }
}