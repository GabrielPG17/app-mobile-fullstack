# NutriPlan: modelagem do banco de dados

Status: **proposta em revisão pela equipe.** Itens marcados como "em aberto" ainda precisam de decisão.

## Diagrama ER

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
        bigint usuario_id FK
        varchar objetivo
        varchar preferencias
    }
    RECEITA {
        bigint id PK
        bigint usuario_id FK "autor"
        bigint categoria_id FK
        varchar nome
        varchar descricao
        varchar preparo
        int porcoes
        int tempo_preparo
        varchar imagem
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
        bigint receita_id FK
        bigint ingrediente_id FK
        decimal quantidade
        varchar unidade
    }
    PLANO_ALIMENTAR {
        bigint id PK
        bigint usuario_id FK
        varchar nome
        date data_inicio
        date data_fim
    }
    REFEICAO_PLANEJADA {
        bigint id PK
        bigint plano_id FK
        bigint receita_id FK
        date data
        varchar tipo_refeicao "CAFE_DA_MANHA, LANCHE, ALMOCO, JANTAR (ceia agrupada em jantar)"
    }
    FAVORITO {
        bigint id PK
        bigint usuario_id FK
        bigint receita_id FK
        timestamp data_criacao "unico por usuario_id + receita_id"
    }
    AVALIACAO {
        bigint id PK
        bigint usuario_id FK
        bigint receita_id FK
        int nota
        varchar comentario "unico por usuario_id + receita_id"
    }
```

## Hierarquia (pai e filho)

Cada linha indica que o item de baixo depende do item de cima.

```
USUARIO
├── PERFIL                  (1:1)
├── PLANO_ALIMENTAR         (1:N)
│   └── REFEICAO_PLANEJADA  (1:N)
├── RECEITA                 (1:N, o usuário é o autor)
├── FAVORITO                (1:N)
└── AVALIACAO               (1:N)

CATEGORIA
└── RECEITA                 (1:N)

RECEITA
├── RECEITA_INGREDIENTE     (1:N)
├── REFEICAO_PLANEJADA      (1:N)
├── FAVORITO                (1:N)
└── AVALIACAO               (1:N)

INGREDIENTE
└── RECEITA_INGREDIENTE     (1:N)
```

## Regras de negócio

| Regra | Decisão |
|---|---|
| Quem edita ou exclui receita | Somente o autor (`usuario_id`) ou ADMIN |
| Excluir receita com planejamento ativo | Bloqueado (erro 409) |
| Favorito | Alterna curtir e tirar a curtida; um por usuário e receita |
| Avaliação | Uma por usuário e receita; editar e excluir só pelo autor |
| Contagem de favoritos | Calculada na hora (`COUNT`), sem mostrar quem favoritou |
| Excluir conta | Receitas e avaliações ficam com "Usuário removido"; perfil, planos e favoritos são apagados |
| Excluir receita | Apaga os favoritos e as avaliações dela |

## Em aberto

- Contador de usuários que usam a receita, e notificações (extras).
- Se o ADMIN pode excluir receita com planejamento ativo.
