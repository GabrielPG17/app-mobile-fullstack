
package com.alimentacao.organizador.service;

import com.alimentacao.organizador.dto.PlanoDetalheResponse;
import com.alimentacao.organizador.dto.PlanoRequest;
import com.alimentacao.organizador.dto.PlanoResponse;
import com.alimentacao.organizador.dto.ReceitaResumoResponse;
import com.alimentacao.organizador.dto.RefeicaoRequest;
import com.alimentacao.organizador.dto.RefeicaoResponse;
import com.alimentacao.organizador.entity.PlanoAlimentar;
import com.alimentacao.organizador.entity.Receita;
import com.alimentacao.organizador.entity.RefeicaoPlanejada;
import com.alimentacao.organizador.entity.Usuario;
import com.alimentacao.organizador.repository.PlanoAlimentarRepository;
import com.alimentacao.organizador.repository.ReceitaRepository;
import com.alimentacao.organizador.repository.RefeicaoPlanejadaRepository;
import com.alimentacao.organizador.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;

@Service
public class PlanoService {

    private final PlanoAlimentarRepository planoRepository;
    private final RefeicaoPlanejadaRepository refeicaoRepository;
    private final ReceitaRepository receitaRepository;
    private final UsuarioRepository usuarioRepository;

    public PlanoService(
            PlanoAlimentarRepository planoRepository,
            RefeicaoPlanejadaRepository refeicaoRepository,
            ReceitaRepository receitaRepository,
            UsuarioRepository usuarioRepository) {

        this.planoRepository = planoRepository;
        this.refeicaoRepository = refeicaoRepository;
        this.receitaRepository = receitaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    private Usuario usuarioAutenticado(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado."));
    }

    @Transactional
    public PlanoResponse criar(PlanoRequest req, String email) {

        if (req.dataFim().isBefore(req.dataInicio())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A data de fim não pode ser anterior à data de início.");
        }

        PlanoAlimentar plano = new PlanoAlimentar();
        plano.setUsuario(usuarioAutenticado(email));
        plano.setNome(req.nome());
        plano.setDataInicio(req.dataInicio());
        plano.setDataFim(req.dataFim());

        return toResponse(planoRepository.save(plano));
    }

    @Transactional(readOnly = true)
    public List<PlanoResponse> listar(String email) {
        Usuario usuario = usuarioAutenticado(email);

        return planoRepository.findByUsuarioId(usuario.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PlanoDetalheResponse buscar(Long id, String email) {

        PlanoAlimentar plano = planoDoUsuario(id, email);

        List<RefeicaoResponse> refeicoes =
                refeicaoRepository.findByPlanoId(plano.getId())
                        .stream()
                        .sorted(Comparator
                                .comparing(RefeicaoPlanejada::getData)
                                .thenComparing(r ->
                                        r.getTipoRefeicao().ordinal()))
                        .map(this::toRefeicaoResponse)
                        .toList();

        return new PlanoDetalheResponse(
                plano.getId(),
                plano.getNome(),
                plano.getDataInicio(),
                plano.getDataFim(),
                refeicoes
        );
    }

    @Transactional
    public RefeicaoResponse adicionarRefeicao(
            Long planoId,
            RefeicaoRequest req,
            String email) {

        PlanoAlimentar plano = planoDoUsuario(planoId, email);

        if (req.data().isBefore(plano.getDataInicio())
                || req.data().isAfter(plano.getDataFim())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A data da refeição está fora do período do plano.");
        }

        // A receita pode ter sido cadastrada por qualquer usuário.
        Receita receita = receitaRepository.findById(req.receitaId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Receita não encontrada."));

        RefeicaoPlanejada refeicao = new RefeicaoPlanejada();
        refeicao.setPlano(plano);
        refeicao.setReceita(receita);
        refeicao.setData(req.data());
        refeicao.setTipoRefeicao(req.tipoRefeicao());

        return toRefeicaoResponse(refeicaoRepository.save(refeicao));
    }

    @Transactional
    public void excluir(Long id, String email) {
        PlanoAlimentar plano = planoDoUsuario(id, email);

        refeicaoRepository.deleteAll(
                refeicaoRepository.findByPlanoId(plano.getId()));

        planoRepository.delete(plano);
    }

    @Transactional
    public void removerRefeicao(
            Long planoId,
            Long refeicaoId,
            String email) {

        planoDoUsuario(planoId, email);

        RefeicaoPlanejada refeicao = refeicaoRepository
                .findById(refeicaoId)
                .filter(r -> r.getPlano().getId().equals(planoId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Refeição não encontrada neste plano."));

        refeicaoRepository.delete(refeicao);
    }

    private PlanoAlimentar planoDoUsuario(Long id, String email) {
        Usuario usuario = usuarioAutenticado(email);

        return planoRepository.findByIdAndUsuarioId(id, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Plano não encontrado."));
    }

    private PlanoResponse toResponse(PlanoAlimentar p) {
        return new PlanoResponse(
                p.getId(),
                p.getNome(),
                p.getDataInicio(),
                p.getDataFim()
        );
    }

    private RefeicaoResponse toRefeicaoResponse(RefeicaoPlanejada r) {
        Receita rc = r.getReceita();

        ReceitaResumoResponse receita = new ReceitaResumoResponse(
                rc.getId(),
                rc.getNome(),
                rc.getImagem(),
                rc.getTempoPreparo(),
                rc.getPorcoes()
        );

        return new RefeicaoResponse(
                r.getId(),
                r.getData(),
                r.getTipoRefeicao(),
                receita
        );
    }
}
