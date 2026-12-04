package com.alimentacao.organizador.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "refeicao_planejada")
public class RefeicaoPlanejada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "plano_id", nullable = false)
    private PlanoAlimentar plano;

    @ManyToOne(optional = false)
    @JoinColumn(name = "receita_id", nullable = false)
    private Receita receita;

    @Column(nullable = false)
    private LocalDate data;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoRefeicao tipoRefeicao;

    public RefeicaoPlanejada() {
    }

    public Long getId() { return id; }

    public PlanoAlimentar getPlano() { return plano; }
    public void setPlano(PlanoAlimentar plano) { this.plano = plano; }

    public Receita getReceita() { return receita; }
    public void setReceita(Receita receita) { this.receita = receita; }

    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }

    public TipoRefeicao getTipoRefeicao() { return tipoRefeicao; }
    public void setTipoRefeicao(TipoRefeicao tipoRefeicao) { this.tipoRefeicao = tipoRefeicao; }
}
