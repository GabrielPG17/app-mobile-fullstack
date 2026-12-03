
import Constants from 'expo-constants';

// Detecta automaticamente o IP do computador que está executando o Expo.
const hostUri = Constants.expoConfig?.hostUri;
const ipComputador = hostUri?.split(':')[0];

// Endereço do Back-End.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (ipComputador
    ? `http://${ipComputador}:8080`
    : 'http://192.168.0.109:8080');

// Usuário logado nesta sessão.
let usuarioAtual = null;

// Salva os dados do usuário logado.
export function salvarUsuario(usuario) {
  usuarioAtual = usuario;
}

// Retorna os dados do usuário logado.
export function lerUsuario() {
  return usuarioAtual;
}

// Limpa os dados do usuário ao sair da conta.
export function limparUsuario() {
  usuarioAtual = null;
}

// Erro personalizado da API.
export class ErroApi extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.campos = campos;
  }
}

// Mensagens padrão para erros HTTP.
const MENSAGENS = {
  400: 'Confira os dados informados.',
  401: 'E-mail ou senha inválidos.',
  403: 'Você não tem autorização para realizar esta ação.',
  404: 'Não encontrado.',
  409: 'Este e-mail já está cadastrado.',
  500: 'Erro interno no servidor.',
};

// Função principal para realizar requisições ao Back-End.
async function pedir(caminho, opcoes = {}, detalhado = false) {
  const usuario = usuarioAtual;
  let resposta;

  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...opcoes,
      headers: {
        'Content-Type': 'application/json',
        'X-Usuario-Id': String(usuario?.id ?? ''),
        ...(opcoes.headers ?? {}),
      },
    });
  } catch (erro) {
    throw new ErroApi(
      0,
      'Não foi possível conectar ao servidor. Verifique se o Back-End está ligado e se o celular está na mesma rede Wi-Fi.'
    );
  }

  if (!resposta.ok) {
    let corpo = {};

    try {
      corpo = await resposta.json();
    } catch {
      corpo = {};
    }

    const mensagem =
      corpo.mensagem ??
      corpo.message ??
      corpo.detail ??
      corpo.error ??
      MENSAGENS[resposta.status] ??
      `Erro ${resposta.status}.`;

    throw new ErroApi(
      resposta.status,
      mensagem,
      corpo.campos ?? corpo.errors
    );
  }

  if (resposta.status === 204) {
    return undefined;
  }

  const texto = await resposta.text();

  if (!texto) {
    return undefined;
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

// Serviços de autenticação.
export const authService = {
  login: (email, senha) =>
    pedir('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        senha,
      }),
    }),

  // Agora envia também a confirmação da senha.
  cadastrar: (nome, email, senha, confirmarSenha) =>
    pedir(
      '/api/auth/cadastro',
      {
        method: 'POST',
        body: JSON.stringify({
          nome,
          email,
          senha,
          confirmarSenha,
        }),
      },
      true
    ),
};

// Serviços de receitas.
export const receitaService = {
  buscar: async (nome) => {
    const dados = await pedir(
      `/api/receitas/buscar?nome=${encodeURIComponent(nome)}`
    );

    return dados.results ?? [];
  },

  importar: (spoonacularId) =>
    pedir(`/api/receitas/importar/${spoonacularId}`, {
      method: 'POST',
    }),

  listarRecentes: () =>
    pedir('/api/receitas/recentes'),

  registrarRecente: (receitaId) =>
    pedir('/api/receitas/recentes', {
      method: 'POST',
      body: JSON.stringify({
        receitaId,
      }),
    }),
};

// Serviços de planos alimentares.
export const planoService = {
  listar: () =>
    pedir('/api/planos'),

  buscar: (id) =>
    pedir(`/api/planos/${id}`),

  criar: (dados) =>
    pedir('/api/planos', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  adicionarRefeicao: (planoId, dados) =>
    pedir(`/api/planos/${planoId}/refeicoes`, {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  excluir: (id) =>
    pedir(`/api/planos/${id}`, {
      method: 'DELETE',
    }),

  removerRefeicao: (planoId, refeicaoId) =>
    pedir(`/api/planos/${planoId}/refeicoes/${refeicaoId}`, {
      method: 'DELETE',
    }),
};

// Serviços do perfil.
export const perfilService = {
  buscar: () =>
    pedir('/api/perfil/me', {}, true),

  atualizar: (dados) =>
    pedir(
      '/api/perfil/me',
      {
        method: 'PUT',
        body: JSON.stringify(dados),
      },
      true
    ),
};

// Serviços relacionados à conta.
export const contaService = {
  alterarSenha: (senhaAtual, novaSenha, confirmarSenha) =>
    pedir(
      '/api/conta/alterar-senha',
      {
        method: 'POST',
        body: JSON.stringify({
          senhaAtual,
          novaSenha,
          confirmarSenha,
        }),
      },
      true
    ),
};
