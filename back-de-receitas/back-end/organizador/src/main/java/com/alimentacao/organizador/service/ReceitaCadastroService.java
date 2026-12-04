
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.ReceitaCadastroRequest;
import com.alimentacao.organizador.dto.ReceitaDetalheResponse;
import com.alimentacao.organizador.dto.ReceitaResumoResponse;
import com.alimentacao.organizador.entity.Categoria;
import com.alimentacao.organizador.entity.Ingrediente;
import com.alimentacao.organizador.entity.OrigemReceita;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.entity.ReceitaIngrediente;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.CategoriaRepository;
import com.alimentacao.organizador.repository.IngredienteRepository;
import com.alimentacao.organizador.repository.ReceitaIngredienteRepository;
import com.alimentacao.organizador.repository.ReceitaRepository;
import com.alimentacao.organizador.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ReceitaCadastroService {

    private final ReceitaRepository receitaRepository;
    private final CategoriaRepository categoriaRepository;
    private final IngredienteRepository ingredienteRepository;
    private final ReceitaIngredienteRepository receitaIngredienteRepository;
    private final UsuarioRepository usuarioRepository;

    public ReceitaCadastroService(
            ReceitaRepository receitaRepository,
            CategoriaRepository categoriaRepository,
            IngredienteRepository ingredienteRepository,
            ReceitaIngredienteRepository receitaIngredienteRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.receitaRepository = receitaRepository;
        this.categoriaRepository = categoriaRepository;
        this.ingredienteRepository = ingredienteRepository;
        this.receitaIngredienteRepository = receitaIngredienteRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public ReceitaResumoResponse cadastrar(
            ReceitaCadastroRequest dados,
            String emailUsuario
    ) {
        Usuario usuario = usuarioRepository.findByEmail(emailUsuario)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));

        Categoria categoria = categoriaRepository.findByNome(dados.categoria())
                .orElseThrow(() -> new RuntimeException("Categoria não encontrada."));

        Receita receita = new Receita();
        receita.setOrigem(OrigemReceita.USUARIO);
        receita.setUsuario(usuario);
        receita.setCategoria(categoria);
        receita.setNome(dados.nome());
        receita.setDescricao(dados.descricao());
        receita.setTempoPreparo(dados.tempoPreparo());
        receita.setPorcoes(dados.porcoes());
        receita.setImagem(dados.imagem());
        receita.setPreparo(
                dados.preparo() == null
                        ? ""
                        : String.join("\n", dados.preparo())
        );
        receita.setDataCriacao(LocalDateTime.now());

        receita = receitaRepository.save(receita);

        if (dados.ingredientes() != null) {
            for (ReceitaCadastroRequest.IngredienteRequest item : dados.ingredientes()) {

                Ingrediente ingrediente = ingredienteRepository
                        .findByNome(item.nome().trim())
                        .orElseGet(() -> {
                            Ingrediente novo = new Ingrediente();
                            novo.setNome(item.nome().trim());
                            return ingredienteRepository.save(novo);
                        });

                ReceitaIngrediente relacao = new ReceitaIngrediente();
                relacao.setReceita(receita);
                relacao.setIngrediente(ingrediente);

                preencherQuantidade(relacao, item.quantidade());

                receitaIngredienteRepository.save(relacao);
            }
        }

        return new ReceitaResumoResponse(
                receita.getId(),
                receita.getNome(),
                receita.getImagem(),
                receita.getTempoPreparo(),
                receita.getPorcoes()
        );
    }

    @Transactional
    public List<ReceitaDetalheResponse> listarTodas() {
        return receitaRepository.findAll().stream()
                .filter(receita -> receita.getOrigem() == OrigemReceita.USUARIO)
                .map(this::converterParaDetalhe)
                .toList();
    }

    @Transactional
    public List<ReceitaDetalheResponse> listar(String emailUsuario) {

        Usuario usuario = usuarioRepository.findByEmail(emailUsuario)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));

        return receitaRepository.findAll().stream()
                .filter(receita ->
                        receita.getUsuario() != null
                                && receita.getUsuario().getId().equals(usuario.getId()))
                .map(this::converterParaDetalhe)
                .toList();
    }

    private ReceitaDetalheResponse converterParaDetalhe(Receita receita) {

        List<ReceitaDetalheResponse.IngredienteResponse> ingredientes =
                receitaIngredienteRepository.findByReceitaId(receita.getId())
                        .stream()
                        .map(this::converterIngrediente)
                        .toList();

        List<String> preparo = receita.getPreparo() == null
                || receita.getPreparo().isBlank()
                ? List.of()
                : List.of(receita.getPreparo().split("\\n"));

        return new ReceitaDetalheResponse(
                receita.getId(),
                receita.getNome(),
                receita.getDescricao(),
                receita.getCategoria() == null
                        ? ""
                        : receita.getCategoria().getNome(),
                receita.getImagem(),
                receita.getTempoPreparo(),
                receita.getPorcoes(),
                ingredientes,
                preparo
        );
    }

    private ReceitaDetalheResponse.IngredienteResponse converterIngrediente(
            ReceitaIngrediente relacao
    ) {
        String quantidade = formatarQuantidade(
                relacao.getQuantidade(),
                relacao.getUnidade()
        );

        return new ReceitaDetalheResponse.IngredienteResponse(
                relacao.getIngrediente().getNome(),
                quantidade
        );
    }

    private String formatarQuantidade(BigDecimal quantidade, String unidade) {

        if (quantidade == null || quantidade.compareTo(BigDecimal.ZERO) == 0) {
            return unidade == null || unidade.isBlank()
                    ? "A gosto"
                    : unidade;
        }

        String numero = quantidade.stripTrailingZeros().toPlainString();

        return unidade == null || unidade.isBlank()
                ? numero
                : numero + " " + unidade;
    }

    private void preencherQuantidade(
            ReceitaIngrediente relacao,
            String texto
    ) {
        String quantidade = texto == null ? "" : texto.trim();

        Pattern pattern = Pattern.compile(
                "^(\\d+(?:[.,]\\d+)?)\\s*(.*)$"
        );

        Matcher matcher = pattern.matcher(quantidade);

        if (matcher.matches()) {
            relacao.setQuantidade(
                    new BigDecimal(matcher.group(1).replace(",", "."))
            );

            relacao.setUnidade(
                    matcher.group(2).isBlank()
                            ? "unidade"
                            : matcher.group(2).trim()
            );
        } else {
            relacao.setQuantidade(BigDecimal.ZERO);
            relacao.setUnidade(
                    quantidade.isBlank()
                            ? "A gosto"
                            : quantidade
            );
        }
    }
}

