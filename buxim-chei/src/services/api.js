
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

export function salvarUsuario(usuario) {
  const dados = usuario?.usuario ?? usuario?.data ?? usuario;

  if (!dados || !dados.token) {
    usuarioAtual = null;
    throw new Error(
      'O login não retornou um token válido. Verifique a resposta do Back-End.'
    );
  }

  usuarioAtual = { ...dados, token: dados.token, tipo: 'Bearer' };
}

export function lerUsuario() {
  return usuarioAtual;
}

export function limparUsuario() {
  usuarioAtual = null;
}

export class ErroApi extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.campos = campos;
  }
}

const MENSAGENS = {
  400: 'Confira os dados informados.',
  401: 'Sua sessão expirou ou você não está autenticado.',
  403: 'Você não tem autorização para realizar esta ação.',
  404: 'Não encontrado.',
  409: 'Este e-mail já está cadastrado.',
  500: 'Erro interno no servidor.',
};

async function pedir(caminho, opcoes = {}) {
  const usuario = usuarioAtual;

  const headers = {
    'Content-Type': 'application/json',
    ...(opcoes.headers ?? {}),
  };

  if (usuario?.id != null) {
    headers['X-Usuario-Id'] = String(usuario.id);
  }

  if (usuario?.token) {
    headers.Authorization = `Bearer ${usuario.token}`;
  }

  console.log('Requisição para:', caminho);
  console.log('Usuário autenticado:', !!usuario);
  console.log('Token disponível:', !!usuario?.token);
  console.log('Authorization enviado:', !!headers.Authorization);

  let resposta;

  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...opcoes,
      headers,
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

  if (resposta.status === 204) return undefined;

  const texto = await resposta.text();

  if (!texto) return undefined;

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export const authService = {
  login: async (email, senha) => {
    const resposta = await pedir('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });

    return resposta?.usuario ?? resposta?.data ?? resposta;
  },

  cadastrar: (nome, email, senha, confirmarSenha) =>
    pedir('/api/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify({ nome, email, senha, confirmarSenha }),
    }),
};

export const receitaService = {
  buscar: async (nome) => {
    const dados = await pedir(
      `/api/receitas/buscar?nome=${encodeURIComponent(nome)}`
    );

    return dados?.results ?? dados?.data?.results ?? [];
  },

  detalhes: (spoonacularId) =>
    pedir(`/api/receitas/${encodeURIComponent(spoonacularId)}`),

  listarTodas: () => pedir('/api/receitas/todas'),

  criar: (dados) =>
    pedir('/api/receitas', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  importar: (spoonacularId) =>
    pedir(`/api/receitas/importar/${spoonacularId}`, {
      method: 'POST',
    }),

  listarRecentes: () => pedir('/api/receitas/recentes'),

  registrarRecente: (receitaId) =>
    pedir('/api/receitas/recentes', {
      method: 'POST',
      body: JSON.stringify({ receitaId }),
    }),
};

export const categoriaService = {
  listar: () => pedir('/api/categorias'),
};

export const planoService = {
  listar: () => pedir('/api/planos'),

  buscar: (id) => pedir(`/api/planos/${id}`),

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

  excluir: (id) => pedir(`/api/planos/${id}`, { method: 'DELETE' }),

  removerRefeicao: (planoId, refeicaoId) =>
    pedir(`/api/planos/${planoId}/refeicoes/${refeicaoId}`, {
      method: 'DELETE',
    }),
};

export const perfilService = {
  buscar: () => pedir('/api/perfil/me'),

  atualizar: (dados) =>
    pedir('/api/perfil/me', {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),
};

export const contaService = {
  alterarSenha: (senhaAtual, novaSenha, confirmarSenha) =>
    pedir('/api/conta/alterar-senha', {
      method: 'POST',
      body: JSON.stringify({ senhaAtual, novaSenha, confirmarSenha }),
    }),
};

// FAVORITOS
export const favoritoService = {
  listar: () => pedir('/api/favoritos'),

  verificar: (receitaId) =>
    pedir(`/api/favoritos/verificar/${receitaId}`),

  adicionar: (receitaId) =>
    pedir(`/api/favoritos/${receitaId}`, {
      method: 'POST',
    }),

  remover: (receitaId) =>
    pedir(`/api/favoritos/${receitaId}`, {
      method: 'DELETE',
    }),
};

// AVALIAÇÕES
export const avaliacaoService = {
  listar: (receitaId) =>
    pedir(`/api/receitas/${receitaId}/avaliacoes`),

  media: (receitaId) =>
    pedir(`/api/receitas/${receitaId}/avaliacoes/media`),

  cadastrar: (receitaId, dados) =>
    pedir(`/api/receitas/${receitaId}/avaliacoes`, {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  atualizar: (receitaId, dados) =>
    pedir(`/api/receitas/${receitaId}/avaliacoes/minha`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),

  excluir: (receitaId) =>
    pedir(`/api/receitas/${receitaId}/avaliacoes/minha`, {
      method: 'DELETE',
    }),
};
