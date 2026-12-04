package com.alimentacao.organizador.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import com.alimentacao.organizador.controller.PerfilController;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice(assignableTypes = PerfilController.class)
public class PerfilExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(PerfilExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<PerfilErroResponse> validacao(
            MethodArgumentNotValidException ex, HttpServletRequest req) {

        Map<String, String> campos = new LinkedHashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(
                e -> campos.putIfAbsent(e.getField(), e.getDefaultMessage()));

        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos",
                "Corrija os campos informados.", req, campos);
    }

    @ExceptionHandler(PerfilNaoEncontradoException.class)
    public ResponseEntity<PerfilErroResponse> naoEncontrado(
            PerfilNaoEncontradoException ex, HttpServletRequest req) {

        return resposta(HttpStatus.NOT_FOUND, "Não encontrado",
                ex.getMessage(), req, null);
    }

    @ExceptionHandler(UsuarioNaoAutenticadoException.class)
    public ResponseEntity<PerfilErroResponse> naoAutenticado(
            UsuarioNaoAutenticadoException ex, HttpServletRequest req) {

        return resposta(HttpStatus.UNAUTHORIZED, "Não autorizado",
                ex.getMessage(), req, null);
    }

    @ExceptionHandler(PerfilAcessoNegadoException.class)
    public ResponseEntity<PerfilErroResponse> acessoNegado(
            PerfilAcessoNegadoException ex, HttpServletRequest req) {

        return resposta(HttpStatus.FORBIDDEN, "Acesso negado",
                ex.getMessage(), req, null);
    }

    @ExceptionHandler({
            HttpMessageNotReadableException.class,
            MethodArgumentTypeMismatchException.class,
            IllegalArgumentException.class
    })
    public ResponseEntity<PerfilErroResponse> requisicaoInvalida(
            Exception ex, HttpServletRequest req) {

        String mensagem = ex instanceof IllegalArgumentException
                ? ex.getMessage()
                : "Corpo ou parâmetros da requisição em formato inválido.";

        return resposta(HttpStatus.BAD_REQUEST, "Requisição inválida",
                mensagem, req, null);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<PerfilErroResponse> integridade(
            DataIntegrityViolationException ex, HttpServletRequest req) {

        log.warn("Violação de integridade", ex);

        return resposta(HttpStatus.CONFLICT, "Conflito",
                "Os dados conflitam com um registro existente.", req, null);
    }

    private ResponseEntity<PerfilErroResponse> resposta(
            HttpStatus status,
            String erro,
            String mensagem,
            HttpServletRequest req,
            Map<String, String> campos) {

        return ResponseEntity.status(status).body(
                PerfilErroResponse.de(
                        status.value(),
                        erro,
                        mensagem,
                        req.getRequestURI(),
                        campos
                )
        );
    }
}