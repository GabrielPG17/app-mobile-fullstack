import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { useTema } from '../context/TemaContext';
import { categoriaService, receitaService } from '../services/api';

const CATEGORIAS_PADRAO = [
  'Entradas',
  'Saladas',
  'Sopas e caldos',
  'Massas',
  'Carnes',
  'Peixes e frutos do mar',
  'Lanches e salgados',
  'Sobremesas',
  'Bebidas',
];

const INGREDIENTE_VAZIO = { quantidade: '', nome: '' };

function comoLista(resposta, chaves = []) {
  if (Array.isArray(resposta)) return resposta;

  for (const chave of chaves) {
    if (Array.isArray(resposta?.[chave])) return resposta[chave];
  }

  if (Array.isArray(resposta?.data)) return resposta.data;

  if (Array.isArray(resposta?.data?.categorias)) {
    return resposta.data.categorias;
  }

  if (Array.isArray(resposta?.data?.receitas)) {
    return resposta.data.receitas;
  }

  return [];
}

function normalizarTexto(valor) {
  return String(valor ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
}

function normalizarCategorias(resposta) {
  const lista = comoLista(resposta, ['categorias', 'results']);

  if (lista.length === 0) {
    return CATEGORIAS_PADRAO.map((nome) => ({
      id: nome,
      nome,
    }));
  }

  const categoriasValidas = lista
    .map((categoria, index) => {
      if (typeof categoria === 'string') {
        return {
          id: categoria,
          nome: categoria,
        };
      }

      const nome = categoria?.nome ?? categoria?.name ?? categoria?.descricao;

      if (!nome) return null;

      return {
        id: categoria?.id ?? categoria?.categoriaId ?? `${nome}-${index}`,
        nome: String(nome).trim(),
      };
    })
    .filter(Boolean);

  return categoriasValidas.length > 0
    ? categoriasValidas
    : CATEGORIAS_PADRAO.map((nome) => ({
        id: nome,
        nome,
      }));
}

function normalizarReceita(item, categoriasDisponiveis = []) {
  const categoriaOriginal =
    item?.categoria ?? item?.category ?? item?.nomeCategoria ?? '';

  let categoriaNome = '';
  let categoriaId =
    item?.categoriaId ??
    item?.categoria_id ??
    item?.categoryId ??
    item?.category_id ??
    null;

  if (categoriaOriginal && typeof categoriaOriginal === 'object') {
    categoriaNome =
      categoriaOriginal.nome ??
      categoriaOriginal.name ??
      categoriaOriginal.descricao ??
      '';

    categoriaId =
      categoriaId ??
      categoriaOriginal.id ??
      categoriaOriginal.categoriaId ??
      null;
  } else {
    categoriaNome = String(categoriaOriginal ?? '');
  }

  let categoriaEncontrada = null;

  if (categoriaId != null) {
    categoriaEncontrada = categoriasDisponiveis.find(
      (categoria) => String(categoria.id) === String(categoriaId)
    );
  }

  if (!categoriaEncontrada && categoriaNome) {
    categoriaEncontrada = categoriasDisponiveis.find(
      (categoria) =>
        normalizarTexto(categoria.nome) === normalizarTexto(categoriaNome) ||
        String(categoria.id) === categoriaNome
    );
  }

  if (categoriaEncontrada) {
    categoriaNome = categoriaEncontrada.nome;
    categoriaId = categoriaEncontrada.id;
  }

  const ingredientesOriginais = Array.isArray(item?.ingredientes)
    ? item.ingredientes
    : Array.isArray(item?.extendedIngredients)
      ? item.extendedIngredients
      : [];

  const ingredientes = ingredientesOriginais.map((ingrediente) => ({
    quantidade: String(
      ingrediente?.quantidade ??
      [ingrediente?.amount, ingrediente?.unit].filter(Boolean).join(' ') ??
      ingrediente?.original ??
      ''
    ),
    nome: String(
      ingrediente?.nome ?? ingrediente?.name ?? ingrediente?.originalName ?? ''
    ),
  }));

  let preparo = Array.isArray(item?.preparo)
    ? item.preparo.map((etapa) =>
        typeof etapa === 'object'
          ? String(etapa?.descricao ?? etapa?.texto ?? etapa?.step ?? '')
          : String(etapa)
      )
    : typeof item?.preparo === 'string'
      ? item.preparo.split(/\r?\n/).map((etapa) => etapa.trim()).filter(Boolean)
      : [];

  if (preparo.length === 0 && typeof item?.instructions === 'string') {
    preparo = item.instructions
      .replace(/<[^>]*>/g, '')
      .split(/\r?\n|(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9])/)
      .map((etapa) => etapa.trim())
      .filter(Boolean);
  }

  if (preparo.length === 0 && Array.isArray(item?.analyzedInstructions)) {
    preparo = item.analyzedInstructions.flatMap((grupo) =>
      Array.isArray(grupo?.steps)
        ? grupo.steps.map((etapa) => String(etapa?.step ?? '')).filter(Boolean)
        : []
    );
  }

  const tempoPreparo =
    item?.tempoPreparo ?? item?.tempo_preparo ?? item?.readyInMinutes ?? null;
  const categoriaApi = Array.isArray(item?.dishTypes) ? item.dishTypes[0] : '';
  const descricaoOriginal = item?.descricao ?? item?.description ?? item?.summary ?? '';

  return {
    id: item?.id ?? `${Date.now()}-${Math.random()}`,
    spoonacularId: item?.spoonacularId ?? item?.id ?? null,
    origem: item?.origem ?? 'usuario',
    nome: String(item?.nome ?? item?.name ?? item?.title ?? 'Receita sem nome'),
    categoria: categoriaNome || categoriaApi || 'Sem categoria',
    categoriaId,
    descricao: String(descricaoOriginal).replace(/<[^>]*>/g, '').trim(),
    tempo: tempoPreparo != null ? `${tempoPreparo} min` : 'Não informado',
    porcoes: item?.porcoes ?? item?.servings ?? 1,
    dificuldade: item?.dificuldade ?? 'Personalizada',
    imagem: item?.imagem ?? item?.image ?? '',
    ingredientes,
    preparo,
  };
}

export default function ReceitasScreen({ route }) {
  const { cores } = useTema();
  const styles = useMemo(() => criarEstilos(cores), [cores]);

  const [receitas, setReceitas] = useState([]);
  const [receitasApi, setReceitasApi] = useState([]);
  const [buscandoApi, setBuscandoApi] = useState(false);
  const [erroBuscaApi, setErroBuscaApi] = useState('');
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState('');

  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('Todas');
  const [categoriaAtivaId, setCategoriaAtivaId] = useState(null);

  const [tela, setTela] = useState('lista');
  const [receitaSelecionada, setReceitaSelecionada] = useState(null);

  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [nomeNovo, setNomeNovo] = useState('');
  const [categoriaNova, setCategoriaNova] = useState('');
  const [tempoNovo, setTempoNovo] = useState('');
  const [imagemNova, setImagemNova] = useState(null);
  const [ingredientesNovos, setIngredientesNovos] = useState([
    { ...INGREDIENTE_VAZIO },
  ]);
  const [preparoNovo, setPreparoNovo] = useState('');
  const [erroFormulario, setErroFormulario] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregarDados = useCallback(async (modoAtualizacao = false) => {
    if (modoAtualizacao) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }

    try {
      const [dadosReceitas, dadosCategorias] = await Promise.all([
        receitaService.listarTodas(),
        categoriaService.listar().catch(() => []),
      ]);

      const listaCategorias = normalizarCategorias(dadosCategorias);

      const listaReceitas = comoLista(dadosReceitas, [
        'receitas',
        'results',
      ]);

      const receitasNormalizadas = listaReceitas.map((item) =>
        normalizarReceita(item, listaCategorias)
      );

      setCategorias(listaCategorias);
      setReceitas(receitasNormalizadas);
      setErroCarregamento('');
    } catch (erro) {
      setErroCarregamento(
        erro?.message ||
          'Não foi possível carregar as receitas. Tente novamente.'
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // Pesquisa na Spoonacular pelo nome digitado ou pela categoria selecionada.
  // Quando a tela abre em "Todas", não faz pesquisa automática na API externa.
  useEffect(() => {
    const termoDigitado = busca.trim();
    const temCategoriaSelecionada = categoriaAtiva !== 'Todas';

    if (termoDigitado.length < 2 && !temCategoriaSelecionada) {
      setReceitasApi([]);
      setErroBuscaApi('');
      setBuscandoApi(false);
      return undefined;
    }

    const termoPesquisa = temCategoriaSelecionada
      ? [categoriaAtiva, termoDigitado].filter(Boolean).join(' ')
      : termoDigitado;

    let cancelada = false;
    setBuscandoApi(true);
    setErroBuscaApi('');

    const temporizador = setTimeout(async () => {
      try {
        const resultados = await receitaService.buscar(termoPesquisa);
        if (cancelada) return;

        const lista = comoLista(resultados, ['results', 'receitas']);
        const normalizadas = lista.map((item) => ({
          ...normalizarReceita(item, categorias),
          id: `spoonacular-${item?.id}`,
          spoonacularId: item?.id,
          origem: 'spoonacular',
        }));

        setReceitasApi(normalizadas);
      } catch (erro) {
        if (!cancelada) {
          setReceitasApi([]);
          setErroBuscaApi(
            erro?.message || 'Não foi possível pesquisar receitas na API externa.'
          );
        }
      } finally {
        if (!cancelada) setBuscandoApi(false);
      }
    }, 550);

    return () => {
      cancelada = true;
      clearTimeout(temporizador);
    };
  }, [busca, categoriaAtiva, categorias]);

  useEffect(() => {
    const categoriaId = route?.params?.categoriaId;
    const categoriaNome = route?.params?.categoria;

    if (categoriaId != null) {
      const encontrada = categorias.find(
        (categoria) => String(categoria.id) === String(categoriaId)
      );

      setCategoriaAtivaId(String(categoriaId));
      setCategoriaAtiva(encontrada?.nome ?? categoriaNome ?? 'Todas');
      setBusca('');
      return;
    }

    if (categoriaNome) {
      const encontrada = categorias.find(
        (categoria) =>
          normalizarTexto(categoria.nome) === normalizarTexto(categoriaNome)
      );

      setCategoriaAtiva(encontrada?.nome ?? categoriaNome);
      setCategoriaAtivaId(
        encontrada ? String(encontrada.id) : null
      );
      setBusca('');
    }
  }, [
    route?.params?.categoria,
    route?.params?.categoriaId,
    categorias,
  ]);

  const categoriasFiltro = useMemo(() => {
    const resultado = [
      {
        id: null,
        nome: 'Todas',
      },
    ];

    const categoriasExibidas = [...categorias];

    receitas.forEach((receita) => {
      if (!receita.categoria || receita.categoria === 'Sem categoria') {
        return;
      }

      const jaExiste = categoriasExibidas.some(
        (categoria) =>
          normalizarTexto(categoria.nome) ===
          normalizarTexto(receita.categoria)
      );

      if (!jaExiste) {
        categoriasExibidas.push({
          id: receita.categoriaId ?? receita.categoria,
          nome: receita.categoria,
        });
      }
    });

    categoriasExibidas.forEach((categoria) => {
      const jaExiste = resultado.some(
        (item) =>
          normalizarTexto(item.nome) === normalizarTexto(categoria.nome)
      );

      if (!jaExiste) {
        resultado.push(categoria);
      }
    });

    return resultado;
  }, [categorias, receitas]);

  const receitasFiltradas = useMemo(() => {
    const termo = normalizarTexto(busca);

    return receitas.filter((receita) => {
      let correspondeCategoria = categoriaAtiva === 'Todas';

      if (!correspondeCategoria && categoriaAtivaId != null) {
        correspondeCategoria =
          receita.categoriaId != null &&
          String(receita.categoriaId) === String(categoriaAtivaId);
      }

      if (!correspondeCategoria && categoriaAtiva !== 'Todas') {
        correspondeCategoria =
          normalizarTexto(receita.categoria) ===
          normalizarTexto(categoriaAtiva);
      }

      const correspondeBusca =
        !termo ||
        normalizarTexto(receita.nome).includes(termo) ||
        normalizarTexto(receita.categoria).includes(termo) ||
        receita.ingredientes.some((ingrediente) =>
          normalizarTexto(ingrediente.nome).includes(termo)
        );

      return correspondeCategoria && correspondeBusca;
    });
  }, [busca, categoriaAtiva, categoriaAtivaId, receitas]);

  const receitasExibidas = useMemo(() => {
    if (receitasApi.length === 0) return receitasFiltradas;

    const nomesLocais = new Set(
      receitasFiltradas.map((receita) => normalizarTexto(receita.nome))
    );

    const externas = receitasApi.filter(
      (receita) => !nomesLocais.has(normalizarTexto(receita.nome))
    );

    return [...receitasFiltradas, ...externas];
  }, [receitasFiltradas, receitasApi]);

  function selecionarCategoria(categoria) {
    setCategoriaAtiva(categoria.nome);
    setCategoriaAtivaId(
      categoria.id != null ? String(categoria.id) : null
    );
  }

  function limparFormulario() {
    setNomeNovo('');
    setCategoriaNova('');
    setTempoNovo('');
    setImagemNova(null);
    setIngredientesNovos([{ ...INGREDIENTE_VAZIO }]);
    setPreparoNovo('');
    setErroFormulario('');
  }

  function abrirCadastro() {
    limparFormulario();
    setTela('cadastro');
  }

  function voltarParaLista() {
    setTela('lista');
    setReceitaSelecionada(null);
    setMostrarCategorias(false);
  }

  async function selecionarImagem() {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso às fotos para adicionar uma imagem à receita.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.72,
        base64: true,
      });

      if (resultado.canceled || !resultado.assets?.length) return;

      const arquivo = resultado.assets[0];

      if (arquivo.fileSize && arquivo.fileSize > 12 * 1024 * 1024) {
        Alert.alert(
          'Imagem muito grande',
          'Escolha uma imagem com até 12 MB.'
        );
        return;
      }

      if (!arquivo.base64) {
        Alert.alert(
          'Erro',
          'Não foi possível processar a imagem escolhida.'
        );
        return;
      }

      const tipo = arquivo.mimeType || 'image/jpeg';

      setImagemNova({
        uri: arquivo.uri,
        base64: `data:${tipo};base64,${arquivo.base64}`,
      });
    } catch (erro) {
      Alert.alert(
        'Erro ao selecionar imagem',
        erro?.message || 'Tente escolher outra imagem.'
      );
    }
  }

  function alterarIngrediente(index, campo, valor) {
    setIngredientesNovos((atuais) =>
      atuais.map((ingrediente, i) =>
        i === index
          ? { ...ingrediente, [campo]: valor }
          : ingrediente
      )
    );
  }

  function adicionarIngrediente() {
    setIngredientesNovos((atuais) => [
      ...atuais,
      { ...INGREDIENTE_VAZIO },
    ]);
  }

  function removerIngrediente(index) {
    setIngredientesNovos((atuais) =>
      atuais.length > 1
        ? atuais.filter((_, i) => i !== index)
        : atuais
    );
  }

  async function salvarReceita() {
    setErroFormulario('');

    const ingredientesValidos = ingredientesNovos
      .filter((item) => item.nome.trim() && item.quantidade.trim())
      .map((item) => ({
        quantidade: item.quantidade.trim(),
        nome: item.nome.trim(),
      }));

    const etapas = preparoNovo
      .split(/\r?\n/)
      .map((etapa) => etapa.trim())
      .filter(Boolean);

    const tempoNumerico = tempoNovo.trim()
      ? Number.parseInt(tempoNovo, 10)
      : null;

    if (!nomeNovo.trim()) {
      setErroFormulario('Informe o nome da receita.');
      return;
    }

    if (!categoriaNova) {
      setErroFormulario('Selecione uma categoria.');
      return;
    }

    if (!imagemNova?.base64) {
      setErroFormulario('Adicione uma foto para sua receita.');
      return;
    }

    if (ingredientesValidos.length === 0) {
      setErroFormulario(
        'Adicione pelo menos um ingrediente com sua quantidade.'
      );
      return;
    }

    if (etapas.length === 0) {
      setErroFormulario(
        'Descreva pelo menos uma etapa do modo de preparo.'
      );
      return;
    }

    if (
      tempoNovo.trim() &&
      (!Number.isFinite(tempoNumerico) || tempoNumerico <= 0)
    ) {
      setErroFormulario(
        'Informe um tempo de preparo válido, em minutos.'
      );
      return;
    }

    const dadosReceita = {
      nome: nomeNovo.trim(),
      descricao:
        'Receita adicionada por você. Confira os ingredientes e o modo de preparo.',
      categoria: categoriaNova,
      tempoPreparo: tempoNumerico,
      porcoes: 1,
      imagem: imagemNova.base64,
      ingredientes: ingredientesValidos,
      preparo: etapas,
    };

    setSalvando(true);

    try {
      const resposta = await receitaService.criar(dadosReceita);

      const receitaDaResposta =
        resposta?.receita ?? resposta?.data ?? resposta ?? {};

      const novaReceita = normalizarReceita(
        {
          ...dadosReceita,
          ...receitaDaResposta,
          imagem: receitaDaResposta?.imagem || imagemNova.base64,
          ingredientes:
            receitaDaResposta?.ingredientes || ingredientesValidos,
          preparo: receitaDaResposta?.preparo || etapas,
        },
        categorias
      );

      setReceitas((atuais) => [novaReceita, ...atuais]);
      setBusca('');
      setCategoriaAtiva('Todas');
      setCategoriaAtivaId(null);
      setReceitaSelecionada(novaReceita);

      limparFormulario();
      setTela('detalhe');
    } catch (erro) {
      setErroFormulario(
        erro?.message ||
          'Não foi possível salvar a receita. Tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  }

  async function abrirReceita(receita) {
    if (receita.origem === 'spoonacular' && receita.spoonacularId) {
      setCarregandoDetalhe(true);

      try {
        const detalhes = await receitaService.detalhes(receita.spoonacularId);

        const receitaDetalhada = normalizarReceita(
          {
            ...detalhes,
            id: `spoonacular-${receita.spoonacularId}`,
            spoonacularId: receita.spoonacularId,
            origem: 'spoonacular',
            title: detalhes?.title ?? receita.nome,
            image: detalhes?.image ?? receita.imagem,
          },
          categorias
        );

        setReceitaSelecionada(receitaDetalhada);
      } catch (erro) {
        Alert.alert(
          'Não foi possível abrir a receita',
          erro?.message || 'Tente novamente.'
        );
        return;
      } finally {
        setCarregandoDetalhe(false);
      }
    } else {
      setReceitaSelecionada(receita);
    }

    setTela('detalhe');
  }

  function renderReceita({ item }) {
    return (
      <Pressable
        style={styles.cardReceita}
        onPress={() => abrirReceita(item)}
        android_ripple={{ color: cores.primaryLight }}
      >
        <View style={styles.cardImagemWrap}>
          {item.imagem ? (
            <Image
              source={{ uri: item.imagem }}
              style={styles.cardImagem}
            />
          ) : (
            <View style={styles.imagemVazia}>
              <Ionicons
                name="restaurant-outline"
                size={35}
                color={cores.primary}
              />
            </View>
          )}

          <Text style={styles.seloCategoria} numberOfLines={1}>
            {item.categoria}
          </Text>
        </View>

        <View style={styles.cardConteudo}>
          <Text style={styles.cardNome} numberOfLines={2}>
            {item.nome}
          </Text>

          <Text style={styles.cardDescricao} numberOfLines={2}>
            {item.descricao || 'Veja os ingredientes e o modo de preparo.'}
          </Text>

          <View style={styles.cardRodape}>
            <Text style={styles.cardTempo}>
              <Ionicons
                name="time-outline"
                size={14}
                color={cores.textSecondary}
              />{' '}
              {item.tempo}
            </Text>

            <Text style={styles.verReceita}>
              Ver receita <Ionicons name="arrow-forward" size={13} />
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  function renderLista() {
    return (
      <>
        <FlatList
          key="lista-receitas"
          data={receitasExibidas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderReceita}
          numColumns={2}
          columnWrapperStyle={styles.linhaCards}
          contentContainerStyle={styles.listaConteudo}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarDados(true)}
              tintColor={cores.primary}
            />
          }
          ListHeaderComponent={(
            <View>
              <Text style={styles.sobretitulo}>
                SEU CANTINHO NA COZINHA
              </Text>

              <Text style={styles.tituloPagina}>
                Encontre sua próxima receita
              </Text>

              <Text style={styles.subtituloPagina}>
                Pesquise pratos e descubra como preparar cada um.
              </Text>

              <View style={styles.campoBusca}>
                <Ionicons
                  name="search-outline"
                  size={21}
                  color={cores.textSecondary}
                />

                <TextInput
                  style={styles.inputBusca}
                  value={busca}
                  onChangeText={setBusca}
                  placeholder="Nome da receita ou ingrediente..."
                  placeholderTextColor={cores.placeholder}
                  returnKeyType="search"
                />

                {!!busca && (
                  <Pressable onPress={() => setBusca('')} hitSlop={10}>
                    <Ionicons
                      name="close-circle"
                      size={21}
                      color={cores.textSecondary}
                    />
                  </Pressable>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filtros}
              >
                {categoriasFiltro.map((categoria) => {
                  const ativa =
                    categoriaAtiva === categoria.nome &&
                    (
                      categoria.id == null ||
                      categoriaAtivaId == null ||
                      String(categoria.id) === String(categoriaAtivaId)
                    );

                  return (
                    <Pressable
                      key={`${categoria.id ?? 'todas'}-${categoria.nome}`}
                      style={[
                        styles.filtro,
                        ativa && styles.filtroAtivo,
                      ]}
                      onPress={() => selecionarCategoria(categoria)}
                    >
                      <Text
                        style={[
                          styles.filtroTexto,
                          ativa && styles.filtroTextoAtivo,
                        ]}
                      >
                        {categoria.nome}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.listaCabecalho}>
                <View>
                  <Text style={styles.tituloSecao}>
                    Receitas para você
                  </Text>

                  <Text style={styles.contagem}>
                    {receitasExibidas.length}{' '}
                    {receitasExibidas.length === 1
                      ? 'receita encontrada'
                      : 'receitas encontradas'}
                  </Text>
                </View>
              </View>

              {buscandoApi && (
                <View style={styles.statusBuscaApi}>
                  <ActivityIndicator size="small" color={cores.primary} />
                  <Text style={styles.textoStatusBusca}>
                    Procurando também na Spoonacular...
                  </Text>
                </View>
              )}

              {!!erroBuscaApi && (
                <Text style={styles.textoErroBusca}>{erroBuscaApi}</Text>
              )}

              {!!erroCarregamento && (
                <View style={styles.caixaErro}>
                  <Text style={styles.textoErro}>
                    {erroCarregamento}
                  </Text>

                  <Pressable
                    style={styles.botaoTentar}
                    onPress={() => carregarDados()}
                  >
                    <Text style={styles.textoBotaoPrimario}>
                      Tentar novamente
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
          ListEmptyComponent={(
            carregando || buscandoApi ? (
              <View style={styles.estadoVazio}>
                <ActivityIndicator
                  size="large"
                  color={cores.primary}
                />
                <Text style={styles.textoVazio}>
                  {buscandoApi ? 'Pesquisando receitas...' : 'Carregando receitas...'}
                </Text>
              </View>
            ) : !erroCarregamento ? (
              <View style={styles.estadoVazio}>
                <Ionicons
                  name="restaurant-outline"
                  size={42}
                  color={cores.textSecondary}
                />

                <Text style={styles.vazioTitulo}>
                  {busca || categoriaAtiva !== 'Todas'
                    ? 'Nenhuma receita encontrada'
                    : 'Ainda não há receitas cadastradas'}
                </Text>

                <Text style={styles.textoVazio}>
                  {busca || categoriaAtiva !== 'Todas'
                    ? 'Tente outro nome, ingrediente ou categoria.'
                    : 'Adicione uma receita para começar sua coleção.'}
                </Text>

                {(busca || categoriaAtiva !== 'Todas') && (
                  <Pressable
                    style={styles.botaoSecundario}
                    onPress={() => {
                      setBusca('');
                      setCategoriaAtiva('Todas');
                      setCategoriaAtivaId(null);
                    }}
                  >
                    <Text style={styles.textoBotaoSecundario}>
                      Limpar filtros
                    </Text>
                  </Pressable>
                )}
              </View>
            ) : null
          )}
        />

        <Pressable
          style={styles.botaoFlutuante}
          onPress={abrirCadastro}
        >
          <Ionicons name="add" size={25} color="#FFFFFF" />
          <Text style={styles.textoBotaoFlutuante}>
            Adicionar receita
          </Text>
        </Pressable>
      </>
    );
  }

  function renderDetalhe() {
    const receita = receitaSelecionada;

    if (!receita) return null;

    return (
      <ScrollView
        key="detalhe-receita"
        style={styles.scrollTela}
        contentContainerStyle={styles.conteudoTela}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botaoVoltar}
          onPress={voltarParaLista}
        >
          <Ionicons
            name="arrow-back"
            size={19}
            color={cores.primary}
          />
          <Text style={styles.textoVoltar}>
            Voltar para receitas
          </Text>
        </Pressable>

        <View style={styles.detalheImagemWrap}>
          {receita.imagem ? (
            <Image
              source={{ uri: receita.imagem }}
              style={styles.detalheImagem}
            />
          ) : (
            <View style={styles.detalheImagemVazia}>
              <Ionicons
                name="restaurant-outline"
                size={55}
                color={cores.primary}
              />
            </View>
          )}

          <Text style={styles.detalheSelo}>
            {receita.categoria}
          </Text>
        </View>

        <View style={styles.detalheConteudo}>
          <Text style={styles.detalheTitulo}>
            {receita.nome}
          </Text>

          {!!receita.descricao && (
            <Text style={styles.detalheDescricao}>
              {receita.descricao}
            </Text>
          )}

          <View style={styles.infosReceita}>
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={16} color={cores.primary} />
              <Text style={styles.infoTexto}>{receita.tempo}</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons name="restaurant-outline" size={16} color={cores.primary} />
              <Text style={styles.infoTexto}>
                {receita.porcoes} porção(ões)
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons name="bar-chart-outline" size={16} color={cores.primary} />
              <Text style={styles.infoTexto}>{receita.dificuldade}</Text>
            </View>
          </View>

          <View style={styles.secaoDetalhe}>
            <View style={styles.tituloBloco}>
              <View style={styles.iconeBloco}>
                <Ionicons name="basket-outline" size={22} color={cores.primary} />
              </View>

              <View style={styles.tituloBlocoTexto}>
                <Text style={styles.tituloBlocoTextoPrincipal}>
                  Ingredientes
                </Text>
                <Text style={styles.legendaSecao}>
                  Tudo o que você vai precisar
                </Text>
              </View>
            </View>

            {receita.ingredientes.length > 0 ? (
              receita.ingredientes.map((ingrediente, index) => (
                <View
                  key={`${ingrediente.nome}-${index}`}
                  style={styles.linhaIngrediente}
                >
                  <Text style={styles.quantidadeIngrediente}>
                    {ingrediente.quantidade}
                  </Text>
                  <Text style={styles.nomeIngrediente}>
                    {ingrediente.nome}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.textoVazio}>
                Os ingredientes não estão disponíveis.
              </Text>
            )}
          </View>

          <View style={styles.secaoDetalhe}>
            <View style={styles.tituloBloco}>
              <View style={styles.iconeBloco}>
                <Ionicons name="list-outline" size={22} color={cores.primary} />
              </View>

              <View style={styles.tituloBlocoTexto}>
                <Text style={styles.tituloBlocoTextoPrincipal}>
                  Modo de preparo
                </Text>
                <Text style={styles.legendaSecao}>
                  Siga as etapas para preparar sua receita
                </Text>
              </View>
            </View>

            {receita.preparo.length > 0 ? (
              receita.preparo.map((etapa, index) => (
                <View
                  key={`etapa-${index}`}
                  style={styles.linhaEtapa}
                >
                  <View style={styles.numeroEtapa}>
                    <Text style={styles.numeroEtapaTexto}>
                      {index + 1}
                    </Text>
                  </View>

                  <Text style={styles.textoEtapa}>
                    {etapa}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.textoVazio}>
                O modo de preparo não está disponível para esta receita.
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    );
  }

  function renderCadastro() {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollTela}
          contentContainerStyle={styles.conteudoTela}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={styles.botaoVoltar}
            onPress={voltarParaLista}
          >
            <Ionicons
              name="arrow-back"
              size={19}
              color={cores.primary}
            />
            <Text style={styles.textoVoltar}>
              Voltar para receitas
            </Text>
          </Pressable>

          <Text style={styles.sobretitulo}>
            SUA COZINHA, SUAS CRIAÇÕES
          </Text>

          <Text style={styles.tituloPagina}>
            Adicionar receita
          </Text>

          <Text style={styles.subtituloPagina}>
            Compartilhe uma receita com sua coleção.
          </Text>

          <View style={styles.secaoFormulario}>
            <Text style={styles.labelCampo}>
              Nome da receita
            </Text>

            <TextInput
              style={styles.input}
              value={nomeNovo}
              onChangeText={setNomeNovo}
              placeholder="Ex.: Bolo de cenoura"
              placeholderTextColor={cores.placeholder}
            />

            <Text style={styles.labelCampo}>
              Categoria
            </Text>

            <Pressable
              style={styles.seletorCategoria}
              onPress={() => setMostrarCategorias(true)}
            >
              <Text
                style={[
                  styles.textoSeletor,
                  !categoriaNova && styles.placeholderSeletor,
                ]}
              >
                {categoriaNova || 'Selecione uma categoria'}
              </Text>

              <Ionicons
                name="chevron-down"
                size={18}
                color={cores.textSecondary}
              />
            </Pressable>

            <Text style={styles.labelCampo}>
              Tempo de preparo (minutos)
            </Text>

            <TextInput
              style={styles.input}
              value={tempoNovo}
              onChangeText={setTempoNovo}
              placeholder="Ex.: 30"
              placeholderTextColor={cores.placeholder}
              keyboardType="numeric"
            />

            <Text style={styles.labelCampo}>
              Foto da receita
            </Text>

            <Pressable
              style={styles.areaUpload}
              onPress={selecionarImagem}
            >
              {imagemNova?.uri ? (
                <Image
                  source={{ uri: imagemNova.uri }}
                  style={styles.previewUpload}
                />
              ) : (
                <View style={styles.placeholderUpload}>
                  <Ionicons
                    name="camera-outline"
                    size={29}
                    color={cores.primary}
                  />
                </View>
              )}

              <View style={styles.textoUploadWrap}>
                <Text style={styles.textoUpload}>
                  {imagemNova ? 'Trocar imagem' : 'Adicionar imagem'}
                </Text>
                <Text style={styles.ajudaUpload}>
                  Escolha uma foto da galeria do seu dispositivo.
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.secaoFormulario}>
            <View style={styles.cabecalhoIngredientes}>
              <Text style={styles.tituloBlocoTextoPrincipal}>
                Ingredientes
              </Text>

              <Pressable
                style={styles.botaoAdicionarLinha}
                onPress={adicionarIngrediente}
              >
                <Ionicons name="add" size={17} color={cores.primary} />
                <Text style={styles.textoAdicionarLinha}>
                  Adicionar
                </Text>
              </Pressable>
            </View>

            {ingredientesNovos.map((ingrediente, index) => (
              <View
                key={`ingrediente-form-${index}`}
                style={styles.linhaIngredienteFormulario}
              >
                <View style={styles.camposIngrediente}>
                  <View style={styles.campoQuantidade}>
                    <Text style={styles.labelCampo}>
                      Quantidade
                    </Text>

                    <TextInput
                      style={styles.input}
                      value={ingrediente.quantidade}
                      onChangeText={(valor) =>
                        alterarIngrediente(index, 'quantidade', valor)
                      }
                      placeholder="Ex.: 2 xícaras"
                      placeholderTextColor={cores.placeholder}
                    />
                  </View>

                  <View style={styles.campoNomeIngrediente}>
                    <Text style={styles.labelCampo}>
                      Ingrediente
                    </Text>

                    <TextInput
                      style={styles.input}
                      value={ingrediente.nome}
                      onChangeText={(valor) =>
                        alterarIngrediente(index, 'nome', valor)
                      }
                      placeholder="Ex.: Farinha"
                      placeholderTextColor={cores.placeholder}
                    />
                  </View>
                </View>

                <Pressable
                  style={styles.botaoRemoverLinha}
                  onPress={() => removerIngrediente(index)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color={cores.danger}
                  />
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.secaoFormulario}>
            <Text style={styles.tituloBlocoTextoPrincipal}>
              Modo de preparo
            </Text>

            <Text style={styles.legendaSecao}>
              Escreva cada etapa em uma linha separada.
            </Text>

            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={preparoNovo}
              onChangeText={setPreparoNovo}
              placeholder={'1. Misture os ingredientes.\n2. Leve ao forno.\n3. Sirva.'}
              placeholderTextColor={cores.placeholder}
              multiline
              textAlignVertical="top"
            />
          </View>

          {!!erroFormulario && (
            <View style={styles.caixaErro}>
              <Text style={styles.textoErro}>
                {erroFormulario}
              </Text>
            </View>
          )}

          <View style={styles.acoesFormulario}>
            <Pressable
              style={styles.botaoCancelar}
              onPress={voltarParaLista}
              disabled={salvando}
            >
              <Text style={styles.textoBotaoCancelar}>
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.botaoSalvar,
                salvando && styles.botaoDesabilitado,
              ]}
              onPress={salvarReceita}
              disabled={salvando}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotaoPrimario}>
                  Salvar receita
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>

        <Modal
          visible={mostrarCategorias}
          transparent
          animationType="fade"
          onRequestClose={() => setMostrarCategorias(false)}
        >
          <Pressable
            style={styles.modalFundo}
            onPress={() => setMostrarCategorias(false)}
          >
            <Pressable
              style={styles.modalConteudo}
              onPress={(evento) => evento.stopPropagation()}
            >
              <View style={styles.modalCabecalho}>
                <Text style={styles.tituloBlocoTextoPrincipal}>
                  Escolha uma categoria
                </Text>

                <Pressable
                  onPress={() => setMostrarCategorias(false)}
                  hitSlop={10}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={cores.textSecondary}
                  />
                </Pressable>
              </View>

              <ScrollView style={styles.listaCategoriasModal}>
                {categorias.map((categoria) => (
                  <Pressable
                    key={String(categoria.id)}
                    style={styles.opcaoCategoria}
                    onPress={() => {
                      setCategoriaNova(categoria.nome);
                      setMostrarCategorias(false);
                    }}
                  >
                    <Text style={styles.textoOpcaoCategoria}>
                      {categoria.nome}
                    </Text>

                    {categoriaNova === categoria.nome && (
                      <Ionicons
                        name="checkmark"
                        size={19}
                        color={cores.primary}
                      />
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      </KeyboardAvoidingView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {carregandoDetalhe && (
        <View style={styles.carregandoDetalhe}>
          <ActivityIndicator size="large" color={cores.primary} />
          <Text style={styles.textoVazio}>
            Carregando receita...
          </Text>
        </View>
      )}

      {tela === 'lista' && renderLista()}
      {tela === 'detalhe' && renderDetalhe()}
      {tela === 'cadastro' && renderCadastro()}
    </SafeAreaView>
  );
}

const criarEstilos = (cores) => StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: cores.background },
  scrollTela: { flex: 1 },
  conteudoTela: { padding: 17, paddingBottom: 35 },
  listaConteudo: { padding: 17, paddingBottom: 100 },
  sobretitulo: { color: cores.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 8 },
  tituloPagina: { color: cores.primaryDark, fontSize: 25, fontWeight: '900', lineHeight: 31 },
  subtituloPagina: { color: cores.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 18 },

  campoBusca: {
    minHeight: 53,
    borderWidth: 1,
    borderColor: cores.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    backgroundColor: cores.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  inputBusca: { flex: 1, minWidth: 0, color: cores.text, fontSize: 13, paddingVertical: 12 },
  filtros: { gap: 8, paddingBottom: 20 },
  filtro: {
    borderWidth: 1,
    borderColor: cores.border,
    backgroundColor: cores.white,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filtroAtivo: { borderColor: cores.primary, backgroundColor: cores.primary },
  filtroTexto: { color: cores.textSecondary, fontSize: 12, fontWeight: '600' },
  filtroTextoAtivo: { color: '#FFFFFF' },
  listaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  tituloSecao: { color: cores.text, fontSize: 17, fontWeight: '800' },
  contagem: { color: cores.textSecondary, fontSize: 11, marginTop: 4 },
  statusBuscaApi: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  textoStatusBusca: { color: cores.textSecondary, fontSize: 11 },
  textoErroBusca: { color: cores.danger, fontSize: 11, marginBottom: 10 },
  linhaCards: { justifyContent: 'space-between', gap: 10 },
  cardReceita: {
    flex: 1,
    minWidth: 0,
    marginBottom: 13,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: cores.border,
    backgroundColor: cores.white,
    elevation: 2,
  },
  cardImagemWrap: { height: 128, backgroundColor: cores.primaryLight, position: 'relative' },
  cardImagem: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagemVazia: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  seloCategoria: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    maxWidth: '90%',
    overflow: 'hidden',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: cores.white,
    color: cores.primary,
    fontSize: 9,
    fontWeight: '800',
  },
  cardConteudo: { padding: 11, minHeight: 125 },
  cardNome: { color: cores.text, fontSize: 14, lineHeight: 18, fontWeight: '800', minHeight: 36 },
  cardDescricao: { color: cores.textSecondary, fontSize: 10, lineHeight: 15, marginTop: 5, minHeight: 30 },
  cardRodape: { borderTopWidth: 1, borderTopColor: cores.border, marginTop: 10, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3 },
  cardTempo: { color: cores.textSecondary, fontSize: 9 },
  verReceita: { color: cores.primary, fontSize: 9, fontWeight: '800' },

  estadoVazio: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 32, gap: 10 },
  vazioTitulo: { color: cores.text, textAlign: 'center', fontSize: 15, fontWeight: '800' },
  textoVazio: { color: cores.textSecondary, textAlign: 'center', fontSize: 12, lineHeight: 18 },
  caixaErro: { padding: 13, borderRadius: 10, borderWidth: 1, borderColor: cores.danger, backgroundColor: cores.erroBg, marginVertical: 10 },
  textoErro: { color: cores.erroTexto, fontSize: 12, lineHeight: 18 },
  botaoTentar: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 9, marginTop: 8, borderRadius: 8, backgroundColor: cores.primary },
  botaoSecundario: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 9, borderWidth: 1, borderColor: cores.primary, marginTop: 5 },
  textoBotaoSecundario: { color: cores.primary, fontWeight: '700', fontSize: 12 },
  botaoFlutuante: {
    position: 'absolute',
    right: 18,
    bottom: 16,
    minHeight: 53,
    borderRadius: 30,
    backgroundColor: cores.primary,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    elevation: 7,
  },
  textoBotaoFlutuante: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },

  botaoVoltar: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 10, marginBottom: 10 },
  textoVoltar: { color: cores.primary, fontWeight: '800', fontSize: 13 },
  detalheImagemWrap: { height: 225, borderRadius: 15, overflow: 'hidden', backgroundColor: cores.primaryLight, position: 'relative' },
  detalheImagem: { width: '100%', height: '100%', resizeMode: 'cover' },
  detalheImagemVazia: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  detalheSelo: { position: 'absolute', left: 14, bottom: 13, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, color: cores.primary, backgroundColor: cores.white, fontSize: 11, fontWeight: '800' },
  detalheConteudo: { paddingTop: 21 },
  detalheTitulo: { color: cores.primaryDark, fontSize: 27, lineHeight: 33, fontWeight: '800', marginBottom: 8 },
  detalheDescricao: { color: cores.textSecondary, fontSize: 13, lineHeight: 20 },
  infosReceita: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: cores.border },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, backgroundColor: cores.primaryLight },
  infoTexto: { color: cores.primary, fontSize: 10, fontWeight: '700' },
  secaoDetalhe: { marginTop: 22 },
  tituloBloco: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 13 },
  tituloBlocoSemMargem: { marginBottom: 0 },
  iconeBloco: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.primaryLight },
  tituloBlocoTexto: { flex: 1 },
  tituloBlocoTextoPrincipal: { color: cores.text, fontSize: 15, fontWeight: '800' },
  legendaSecao: { color: cores.textSecondary, fontSize: 10, marginTop: 3 },
  linhaIngrediente: { flexDirection: 'row', gap: 12, borderBottomWidth: 1, borderBottomColor: cores.border, paddingVertical: 11 },
  quantidadeIngrediente: { minWidth: 94, color: cores.primary, fontWeight: '800', fontSize: 12 },
  nomeIngrediente: { flex: 1, color: cores.text, fontSize: 12, lineHeight: 18 },
  linhaEtapa: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginBottom: 14 },
  numeroEtapa: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: cores.primary },
  numeroEtapaTexto: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  textoEtapa: { flex: 1, paddingTop: 4, color: cores.text, fontSize: 12, lineHeight: 19 },

  secaoFormulario: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: cores.border, backgroundColor: cores.white, marginBottom: 13 },
  areaUpload: { minHeight: 100, borderWidth: 1, borderStyle: 'dashed', borderColor: cores.primary, borderRadius: 12, backgroundColor: cores.primaryLight, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 12 },
  placeholderUpload: { width: 74, height: 74, borderRadius: 10, backgroundColor: cores.white, alignItems: 'center', justifyContent: 'center' },
  previewUpload: { width: 74, height: 74, borderRadius: 10, resizeMode: 'cover' },
  textoUploadWrap: { flex: 1, gap: 5 },
  textoUpload: { color: cores.primary, fontSize: 13, fontWeight: '800' },
  ajudaUpload: { color: cores.textSecondary, fontSize: 9, lineHeight: 14 },
  labelCampo: { color: cores.text, fontWeight: '700', fontSize: 11, marginTop: 14, marginBottom: 7 },
  input: { minHeight: 44, borderRadius: 9, borderWidth: 1, borderColor: cores.border, backgroundColor: cores.inputBg || cores.white, paddingHorizontal: 12, paddingVertical: 10, color: cores.text, fontSize: 12 },
  seletorCategoria: { minHeight: 44, borderRadius: 9, borderWidth: 1, borderColor: cores.border, backgroundColor: cores.inputBg || cores.white, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  textoSeletor: { color: cores.text, fontSize: 12 },
  placeholderSeletor: { color: cores.placeholder },
  cabecalhoIngredientes: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 13 },
  botaoAdicionarLinha: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 8, backgroundColor: cores.primaryLight },
  textoAdicionarLinha: { color: cores.primary, fontSize: 10, fontWeight: '800' },
  linhaIngredienteFormulario: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 10 },
  camposIngrediente: { flex: 1, flexDirection: 'row', gap: 8 },
  campoQuantidade: { flex: 0.9 },
  campoNomeIngrediente: { flex: 1.2 },
  botaoRemoverLinha: { width: 38, height: 43, borderRadius: 9, borderWidth: 1, borderColor: cores.border, alignItems: 'center', justifyContent: 'center', marginBottom: 0 },
  inputMultiline: { minHeight: 135, paddingTop: 12, lineHeight: 19 },
  acoesFormulario: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginBottom: 25 },
  botaoCancelar: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 9, borderWidth: 1, borderColor: cores.border, backgroundColor: cores.white },
  textoBotaoCancelar: { color: cores.textSecondary, fontSize: 12, fontWeight: '700' },
  botaoSalvar: { minHeight: 46, minWidth: 130, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderRadius: 9, backgroundColor: cores.primary },
  botaoDesabilitado: { opacity: 0.65 },
  textoBotaoPrimario: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  modalFundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 22 },
  modalConteudo: { maxHeight: '75%', backgroundColor: cores.white, borderRadius: 16, padding: 17 },
  modalCabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: cores.border },
  listaCategoriasModal: { marginTop: 6 },
  opcaoCategoria: { minHeight: 47, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: cores.border, paddingVertical: 10 },
  textoOpcaoCategoria: { color: cores.text, fontSize: 13 },
});