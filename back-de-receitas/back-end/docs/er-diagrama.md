# NutriPlan: diagrama ER

Diagrama com as 10 entidades, chaves e relações. Detalhes e regras de negócio em `modelagem-er.md`.

![Diagrama ER](modelagem-er.png)

## Versão editável (Mermaid)

```mermaid
erDiagram
    USUARIO ||--o| PERFIL : possui
    USUARIO ||--o{ PLANO_ALIMENTAR : cria
    USUARIO ||--o{ RECEITA : autora
    USUARIO ||--o{ FAVORITO : marca
    USUARIO ||--o{ AVALIACAO : escreve
    CATEGORIA ||--o{ RECEITA : agrupa
    RECEITA ||--o{ RECEITA_INGREDIENTE : tem
    INGREDIENTE ||--o{ RECEITA_INGREDIENTE : aparece_em
    RECEITA ||--o{ FAVORITO : recebe
    RECEITA ||--o{ AVALIACAO : recebe
    PLANO_ALIMENTAR ||--o{ REFEICAO_PLANEJADA : contem
    RECEITA ||--o{ REFEICAO_PLANEJADA : usada_em

    USUARIO {
        bigint id PK
        varchar nome
        varchar email UK
        varchar senha "hash BCrypt, 60 caracteres"
        varchar role "USER ou ADMIN"
    }
    PERFIL {
        bigint id PK
        varchar objetivo
        varchar preferencias
        bigint usuario_id FK
    }
    RECEITA {
        bigint id PK
        varchar nome
        varchar descricao
        varchar preparo
        int porcoes
        int tempo_preparo
        varchar imagem
        bigint usuario_id FK
        bigint categoria_id FK
    }
    CATEGORIA {
        bigint id PK
        varchar nome
        varchar descricao
    }
    INGREDIENTE {
        bigint id PK
        varchar nome
        varchar unidade_padrao
    }
    RECEITA_INGREDIENTE {
        bigint id PK
        decimal quantidade
        varchar unidade
        bigint receita_id FK
        bigint ingrediente_id FK
    }
    PLANO_ALIMENTAR {
        bigint id PK
        varchar nome
        date data_inicio
        date data_fim
        bigint usuario_id FK
    }
    REFEICAO_PLANEJADA {
        bigint id PK
        date data
        varchar tipo_refeicao "CAFE_DA_MANHA, LANCHE, ALMOCO, JANTAR"
        bigint plano_id FK
        bigint receita_id FK
    }
    FAVORITO {
        bigint id PK
        timestamp data_criacao "unico por usuario_id + receita_id"
        bigint usuario_id FK
        bigint receita_id FK
    }
    AVALIACAO {
        bigint id PK
        int nota
        varchar comentario "unico por usuario_id + receita_id"
        bigint usuario_id FK
        bigint receita_id FK
    }

```
