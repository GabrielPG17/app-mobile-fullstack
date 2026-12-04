# NutriPlan
- Aplicativo mobile desenvolvido para facilitar a busca, organização e gerenciamento de receitas culinárias, permitindo que os usuários encontrem receitas, criem planos alimentares, favoritem pratos e avaliem receitas.
---
## Integrantes da equipe

- Caio Emilio Lacerda do Nascimento
- Gabriel do Nascimento de Souza
- Gustavo Lucena Cortez
- Wanderson da Silva Santos
- Yan Abílio dos Santos Ferreira
---

## 1. Tecnologias utilizadas

### Mobile
- React Native
- Expo
- JavaScript
- React Navigation
- AsyncStorage
- Expo Vector Icons

### Back-end
- Java
- Spring Boot
- Spring Security
- JWT
- Spring Data JPA
- Maven

### Banco de dados
- PostgreSQL

### API externa
- Spoonacular

---

### atençao
- os diagramas estao dentro da pasta /doc dentro da pasta do back-end 

## 2. Funcionalidades

- Cadastro e login de usuários.
- Pesquisa de receitas.
- Exploração de receitas.
- Visualização de categorias.
- Cadastro de receitas.
- Gerenciamento de receitas salvas.
- Sistema de favoritos.
- Avaliação de receitas.
- Gerenciamento de planos alimentares.
- Perfil do usuário.
- Configurações do aplicativo.
- Tema claro e escuro.

---

## 3. Rotas de navegação do Mobile

O aplicativo utiliza a biblioteca React Navigation para controlar a navegação entre as telas.

As rotas estão definidas no arquivo `src/navigation/AppNavigator.js`.

### 3.1 Stack Navigation

Responsável pela navegação principal entre as telas.

| Rota | Tela | Descrição |
|---|---|---|
| Login | LoginScreen | Tela de entrada do usuário |
| Cadastro | CadastroScreen | Cadastro de novos usuários |
| Principal | MainTabs | Área principal do aplicativo |
| Categorias | CategoriasScreen | Exibição das categorias |
| Configuracoes | ConfiguracoesScreen | Configurações do aplicativo |

### 3.2 Bottom Tabs

Menu inferior responsável pela navegação entre as principais funcionalidades.

| Rota | Tela | Descrição |
|---|---|---|
| Inicio | HomeScreen | Página inicial |
| Receitas | ReceitasScreen | Pesquisa e visualização de receitas |
| Favoritos | FavoritosScreen | Lista de receitas favoritas |
| Categorias | CategoriasScreen | Organização das receitas por categorias |
| Planos | PlanosScreen | Gerenciamento de planos alimentares |
| Perfil | PerfilScreen | Informações do usuário |

---

## 4. Rotas da API (Back-end)

O Back-end utiliza Spring Boot e disponibiliza endpoints REST para a comunicação com o aplicativo Mobile.

A API utiliza o prefixo `/api` para organizar suas rotas.

### 4.1 Autenticação

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/auth/cadastro` | Cadastrar usuário |
| POST | `/api/auth/login` | Realizar login |

### 4.2 Receitas

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| GET | `/api/receitas/buscar` | Buscar receitas pelo nome |
| GET | `/api/receitas/explorar` | Explorar receitas |
| GET | `/api/receitas/{id}` | Consultar detalhes de uma receita |
| POST | `/api/receitas` | Cadastrar receita |
| GET | `/api/receitas/minhas` | Listar receitas do usuário |
| GET | `/api/receitas/todas` | Listar todas as receitas |
| POST | `/api/receitas/recentes` | Registrar receita visualizada |
| GET | `/api/receitas/recentes` | Listar receitas recentes |
| POST | `/api/receitas/importar/{id}` | Importar receita |
| GET | `/api/receitas/salvas` | Listar receitas salvas |

**Parâmetros de consulta:**

- `/api/receitas/buscar?nome=bolo`: recebe o nome da receita.
- `/api/receitas/explorar?tipo=vegetariana&quantidade=60`: recebe o tipo e a quantidade de receitas desejadas.

### 4.3 Categorias

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| GET | `/api/categorias` | Listar categorias disponíveis |

### 4.4 Planos alimentares

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/planos` | Criar plano alimentar |
| GET | `/api/planos` | Listar planos do usuário |
| GET | `/api/planos/{id}` | Consultar plano específico |
| POST | `/api/planos/{id}/refeicoes` | Adicionar refeição ao plano |
| DELETE | `/api/planos/{id}` | Excluir plano |
| DELETE | `/api/planos/{id}/refeicoes/{refeicaoId}` | Remover refeição do plano |

### 4.5 Favoritos

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/favoritos/{receitaId}` | Adicionar receita aos favoritos |
| GET | `/api/favoritos` | Listar receitas favoritas |
| DELETE | `/api/favoritos/{receitaId}` | Remover receita dos favoritos |
| GET | `/api/favoritos/verificar/{receitaId}` | Verificar se uma receita é favorita |

### 4.6 Avaliações

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/receitas/{receitaId}/avaliacoes` | Cadastrar avaliação |
| GET | `/api/receitas/{receitaId}/avaliacoes` | Listar avaliações |
| PUT | `/api/receitas/{receitaId}/avaliacoes/minha` | Atualizar avaliação do usuário |
| DELETE | `/api/receitas/{receitaId}/avaliacoes/minha` | Excluir avaliação do usuário |
| GET | `/api/receitas/{receitaId}/avaliacoes/media` | Consultar média das avaliações |

### 4.7 Perfil

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| GET | `/api/perfil/me` | Consultar perfil do usuário autenticado |
| PUT | `/api/perfil/me` | Atualizar perfil |
| GET | `/api/perfis/{id}` | Consultar perfil por ID |
| GET | `/api/perfis` | Listar perfis |
| GET | `/api/perfis/periodo` | Consultar perfis por período |
| GET | `/api/perfis/estatisticas` | Consultar estatísticas dos perfis |
| DELETE | `/api/perfis/{id}` | Excluir perfil |

**Parâmetros de consulta:**

- `/api/perfis?nome=Maria`: filtrar pelo nome.
- `/api/perfis?objetivo=Emagrecimento`: filtrar pelo objetivo.
- `/api/perfis/periodo?de=2026-01-01&ate=2026-12-31`: consultar por período.

### 4.8 Conta

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/conta/alterar-senha` | Alterar senha do usuário |

---

## 5. Métodos HTTP utilizados

| Método | Finalidade |
|---|---|
| GET | Consultar informações |
| POST | Enviar informações e cadastrar dados |
| PUT | Atualizar informações existentes |
| DELETE | Excluir informações |

---

## 6. Autenticação da API

A autenticação é realizada por meio de JWT (JSON Web Token).

Após realizar o login, o servidor retorna um token que deve ser enviado nas requisições que exigem autenticação.

Exemplo de cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

---

## 7. Instalação e execução do Mobile

### Pré-requisitos

- Node.js e npm.
- Expo.
- Visual Studio Code.
- Expo Go ou emulador Android.

### Instalação

1. Baixe ou clone o repositório.
2. Abra a pasta do projeto no Visual Studio Code.
3. Abra o terminal.
4. Instale as dependências:

```bash
npm install
```

### Executar o aplicativo

Execute o comando:

```bash
npx expo start
```

Depois, utilize o Expo Go para abrir o aplicativo ou execute em um emulador Android.

---

## 8. Configuração e execução do Back-end

### Pré-requisitos

- Java JDK.
- IntelliJ IDEA.
- Maven.
- PostgreSQL.

### Configuração do banco de dados

O projeto utiliza PostgreSQL.

- Crie o banco de dados:

### CREATE DATABASE buxim_chei;

- As configurações estão no arquivo application.properties.

### Configure as seguintes variáveis de ambiente:

```bash
DB_URL=jdbc:postgresql://localhost:5433/buxim_chei
DB_USERNAME=postgres
DB_PASSWORD=sua_senha

SPOONACULAR_API_KEY=sua_chave_api
JWT_SECRET=sua_chave_secreta
```
### Executar o Back-end

1. Abra o projeto na IDE IntelliJ IDEA.
2. Aguarde o carregamento das dependências Maven.
3. Configure as variáveis de ambiente.
4. Execute a classe principal do Spring Boot.

O servidor será iniciado na porta **8080**.

---

## 9. Considerações finais

O NutriPlan foi desenvolvido com o objetivo de facilitar a organização alimentar e proporcionar uma experiência prática aos usuários, reunindo funcionalidades de pesquisa, gerenciamento de receitas, favoritos, avaliações e planejamento alimentar em um único aplicativo.
