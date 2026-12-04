package com.alimentacao.organizador.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

// Tabela associativa: uma receita tem vários ingredientes, cada um com quantidade e unidade.
@Entity
@Table(name = "receita_ingrediente",
        uniqueConstraints = @UniqueConstraint(columnNames = {"receita_id", "ingrediente_id"}))
public class ReceitaIngrediente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "receita_id", nullable = false)
    private Receita receita;

    @ManyToOne(optional = false)
    @JoinColumn(name = "ingrediente_id", nullable = false)
    private Ingrediente ingrediente;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal quantidade;

    private String unidade;

    public ReceitaIngrediente() {
    }

    public Long getId() { return id; }

    public Receita getReceita() { return receita; }
    public void setReceita(Receita receita) { this.receita = receita; }

    public Ingrediente getIngrediente() { return ingrediente; }
    public void setIngrediente(Ingrediente ingrediente) { this.ingrediente = ingrediente; }

    public BigDecimal getQuantidade() { return quantidade; }
    public void setQuantidade(BigDecimal quantidade) { this.quantidade = quantidade; }

    public String getUnidade() { return unidade; }
    public void setUnidade(String unidade) { this.unidade = unidade; }
}
