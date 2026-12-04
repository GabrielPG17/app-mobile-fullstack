
package com.alimentacao.organizador.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

// Tabela única de receitas: as cadastradas pelos usuários e as importadas do Spoonacular.
@Entity
@Table(name = "receita")
public class Receita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrigemReceita origem;

    // Só preenchido para receitas importadas. Único, para não importar a mesma duas vezes.
    @Column(unique = true)
    private Long spoonacularId;

    // Autor da receita. Vazio para receitas importadas.
    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(nullable = false)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(columnDefinition = "TEXT")
    private String preparo;

    private Integer porcoes;

    private Integer tempoPreparo;

    @Column(columnDefinition = "TEXT")
    private String imagem;

    @Column(nullable = false)
    private LocalDateTime dataCriacao;

    public Receita() {
    }

    public static Receita importada(Long spoonacularId, String nome, String imagem,
                                    Integer tempoPreparo, Integer porcoes) {
        Receita r = new Receita();
        r.origem = OrigemReceita.SPOONACULAR;
        r.spoonacularId = spoonacularId;
        r.nome = nome;
        r.imagem = imagem;
        r.tempoPreparo = tempoPreparo;
        r.porcoes = porcoes;
        r.dataCriacao = LocalDateTime.now();
        return r;
    }

    public Long getId() {
        return id;
    }

    public OrigemReceita getOrigem() {
        return origem;
    }

    public void setOrigem(OrigemReceita origem) {
        this.origem = origem;
    }

    public Long getSpoonacularId() {
        return spoonacularId;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getPreparo() {
        return preparo;
    }

    public void setPreparo(String preparo) {
        this.preparo = preparo;
    }

    public Integer getPorcoes() {
        return porcoes;
    }

    public void setPorcoes(Integer porcoes) {
        this.porcoes = porcoes;
    }

    public Integer getTempoPreparo() {
        return tempoPreparo;
    }

    public void setTempoPreparo(Integer tempoPreparo) {
        this.tempoPreparo = tempoPreparo;
    }

    public String getImagem() {
        return imagem;
    }

    public void setImagem(String imagem) {
        this.imagem = imagem;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    public void setDataCriacao(LocalDateTime dataCriacao) {
        this.dataCriacao = dataCriacao;
    }
}

