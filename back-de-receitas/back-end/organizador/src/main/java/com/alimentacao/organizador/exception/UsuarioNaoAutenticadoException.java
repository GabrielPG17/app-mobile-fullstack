package com.alimentacao.organizador.exception;

public class UsuarioNaoAutenticadoException extends RuntimeException {

    public UsuarioNaoAutenticadoException(String mensagem) {
        super(mensagem);
    }
}