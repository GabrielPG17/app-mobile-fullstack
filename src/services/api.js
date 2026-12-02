// Endereço do back-end. No celular, "localhost" aponta para o próprio celular,
// então use o IP do computador na rede (ex.: http://192.168.0.10:8080).
// Pode ser definido no .env como EXPO_PUBLIC_API_URL.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.3:8080';

// Usuário logado nesta sessão. Fica só na memória: some ao fechar o app.
let usuarioAtual = null;

export function salvarUsuario(usuario) {
  usuarioAtual = usuario;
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
    this.status = status;
    // Erros por campo vindos do back, ex.: { nome: 'Nome inválido' }
    this.campos = campos;
  }
}

const MENSAGENS = {
  400: 'Confira os dados informados.',
  401: 'E-mail ou senha inválidos.',
  404: 'Não encontrado.',
  409: 'Este e-mail já está cadastrado.',
};

// detalhado: usa a mensagem e os erros por campo que o back devolve no corpo do erro.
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
  } catch {
    throw new ErroApi(0, 'Não foi possível conectar ao servidor.');
  }

  if (!resposta.ok) {
    let corpo = {};
    if (detalhado) {
      corpo = await resposta.json().catch(() => ({}));
    }
    const mensagem =
      corpo.mensagem ??
      corpo.message ??
      corpo.detail ??
      MENSAGENS[resposta.status] ??
      `Erro ${resposta.status}.`;
    throw new ErroApi(resposta.status, mensagem, corpo.campos);
  }

  if (resposta.status === 204) {
    return undefined;
  }
  return resposta.json();
}

export const authService = {
  login: (email, senha) =>
    pedir('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),

  cadastrar: (nome, email, senha) =>
    pedir('/api/auth/cadastro', { method: 'POST', body: JSON.stringify({ nome, email, senha }) }),
};

export const receitaService = {
  // Pesquisa no Spoonacular. Os títulos vêm em inglês.
  buscar: async (nome) => {
    const dados = await pedir(`/api/receitas/buscar?nome=${encodeURIComponent(nome)}`);
    return dados.results ?? [];
  },

  // Salva a receita escolhida no nosso banco e devolve o id interno dela.
  importar: (spoonacularId) =>
    pedir(`/api/receitas/importar/${spoonacularId}`, { method: 'POST' }),

  listarRecentes: () => pedir('/api/receitas/recentes'),

  registrarRecente: (receitaId) =>
    pedir('/api/receitas/recentes', { method: 'POST', body: JSON.stringify({ receitaId }) }),
};

export const planoService = {
  listar: () => pedir('/api/planos'),

  buscar: (id) => pedir(`/api/planos/${id}`),

  criar: (dados) => pedir('/api/planos', { method: 'POST', body: JSON.stringify(dados) }),

  adicionarRefeicao: (planoId, dados) =>
    pedir(`/api/planos/${planoId}/refeicoes`, { method: 'POST', body: JSON.stringify(dados) }),

  excluir: (id) => pedir(`/api/planos/${id}`, { method: 'DELETE' }),

  removerRefeicao: (planoId, refeicaoId) =>
    pedir(`/api/planos/${planoId}/refeicoes/${refeicaoId}`, { method: 'DELETE' }),
};

export const perfilService = {
  buscar: () => pedir('/api/perfil/me', {}, true),

  atualizar: (dados) =>
    pedir('/api/perfil/me', { method: 'PUT', body: JSON.stringify(dados) }, true),
};

export const contaService = {
  alterarSenha: (senhaAtual, novaSenha, confirmarSenha) =>
    pedir(
      '/api/conta/alterar-senha',
      { method: 'POST', body: JSON.stringify({ senhaAtual, novaSenha, confirmarSenha }) },
      true
    ),
};
