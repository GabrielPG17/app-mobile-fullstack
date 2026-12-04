
package com.alimentacao.organizador.dto;

import java.time.LocalDate;

import org.hibernate.validator.constraints.URL;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

public record PerfilRequest(
        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 130, message = "O nome deve ter no máximo 130 caracteres")
        String nome,

        @Size(max = 500, message = "A bio deve ter no máximo 500 caracteres")
        String bio,

        @URL(message = "A URL do avatar é inválida")
        @Size(max = 500, message = "A URL do avatar deve ter no máximo 500 caracteres")
        String avatarUrl,

        @Past(message = "A data de nascimento deve estar no passado")
        LocalDate dataNascimento,

        @Size(max = 255, message = "O objetivo deve ter no máximo 255 caracteres")
        String objetivo,

        @Size(max = 1000, message = "As preferências devem ter no máximo 1000 caracteres")
        String preferencias) {
}