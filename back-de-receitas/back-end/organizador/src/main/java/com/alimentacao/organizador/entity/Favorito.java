package com.alimentacao.organizador.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

// Um favorito por usuário e receita. Quem favoritou não aparece para outros usuários.
@Entity
@Table(name = "favorito",
        uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "receita_id"}))
public class Favorito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(optional = false)
    @JoinColumn(name = "receita_id", nullable = false)
    private Receita receita;

    @Column(nullable = false)
    private LocalDateTime dataCriacao;

    public Favorito() {
    }

    public Long getId() { return id; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public Receita getReceita() { return receita; }
    public void setReceita(Receita receita) { this.receita = receita; }

    public LocalDateTime getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(LocalDateTime dataCriacao) { this.dataCriacao = dataCriacao; }
}
