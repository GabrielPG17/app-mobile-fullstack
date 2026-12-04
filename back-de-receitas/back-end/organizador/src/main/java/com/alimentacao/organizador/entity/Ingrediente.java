package com.alimentacao.organizador.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "ingrediente")
public class Ingrediente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nome;

    private String unidadePadrao;

    public Ingrediente() {
    }

    public Long getId() { return id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getUnidadePadrao() { return unidadePadrao; }
    public void setUnidadePadrao(String unidadePadrao) { this.unidadePadrao = unidadePadrao; }
}
