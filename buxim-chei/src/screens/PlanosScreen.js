import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { useTema } from '../context/TemaContext';
import { lerUsuario, planoService, receitaService } from '../services/api';
import CalendarioCampo from '../components/CalendarioCampo';

const TIPOS = [
  { valor: 'CAFE_DA_MANHA', rotulo: 'Café da manhã' },
  { valor: 'LANCHE', rotulo: 'Lanche' },
  { valor: 'ALMOCO', rotulo: 'Almoço' },
  { valor: 'JANTAR', rotulo: 'Jantar' },
];

const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function rotuloTipo(valor) {
  return TIPOS.find((t) => t.valor === valor)?.rotulo ?? valor;
}

// "2026-12-06" vira data local, sem deslocamento de fuso.
function parseData(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function formatarIso(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function formatarCurto(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}`;
}

function diasDoPeriodo(inicio, fim) {
  const dias = [];
  const atual = parseData(inicio);
  const ultimo = parseData(fim);
  while (atual <= ultimo) {
    dias.push(new Date(atual));
    atual.setDate(atual.getDate() + 1);
  }
  return dias;
}

// Semanas de 7 posições (domingo a sábado); posições fora do plano ficam null.
function agruparSemanas(dias) {
  const semanas = [];
  dias.forEach((dia) => {
    if (dia.getDay() === 0 || semanas.length === 0) {
      semanas.push(Array(7).fill(null));
    }
    semanas[semanas.length - 1][dia.getDay()] = dia;
  });
  return semanas;
}

export default function PlanosScreen() {
  const { cores: colors } = useTema();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const usuario = lerUsuario();

  const [planos, setPlanos] = useState([]);
  const [planoAtivo, setPlanoAtivo] = useState(null);
  const [recentes, setRecentes] = useState([]);
  const [semanaIndice, setSemanaIndice] = useState(0);

  const [novoPlano, setNovoPlano] = useState({ nome: '', dataInicio: '', dataFim: '' });

  // Janela de escolha de receita. { data, tipoRefeicao, substituirId } quando aberta; null quando fechada.
  // substituirId existe quando a pessoa escolhe "Editar" em um horário já preenchido.
  const [slotBusca, setSlotBusca] = useState(null);
  const [textoBusca, setTextoBusca] = useState('');
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const carregarPlanos = useCallback(() => {
    planoService.listar().then(setPlanos).catch((e) => alert(e.message));
  }, []);

  const carregarRecentes = useCallback(() => {
    receitaService.listarRecentes().then(setRecentes).catch(() => setRecentes([]));
  }, []);

  // Recarrega sempre que a aba volta a aparecer, para refletir o usuário logado atual.
  useFocusEffect(
    useCallback(() => {
      carregarPlanos();
      carregarRecentes();
    }, [carregarPlanos, carregarRecentes]),
  );

  function recarregarPlano(id) {
    return planoService
      .buscar(id)
      .then((detalhe) => setPlanoAtivo(detalhe))
      .catch((e) => alert(e.message));
  }

  function abrirPlano(id) {
    setSemanaIndice(0);
    recarregarPlano(id);
  }

  function criarPlano() {
    const dataValida = (d) => DATA_REGEX.test(d);
    if (!novoPlano.nome.trim() || !dataValida(novoPlano.dataInicio) || !dataValida(novoPlano.dataFim)) {
      alert('Preencha o nome e escolha as datas de início e fim no calendário.');
      return;
    }
    planoService
      .criar({
        nome: novoPlano.nome.trim(),
        dataInicio: novoPlano.dataInicio,
        dataFim: novoPlano.dataFim,
      })
      .then((plano) => {
        setNovoPlano({ nome: '', dataInicio: '', dataFim: '' });
        carregarPlanos();
        abrirPlano(plano.id);
      })
      .catch((e) => alert(e.message));
  }

  function excluirPlano() {
    if (!planoAtivo) return;
    Alert.alert(
      'Excluir plano',
      `O plano "${planoAtivo.nome}" e todas as refeições dele serão removidos. Essa ação não pode ser desfeita.`,
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim',
          style: 'destructive',
          onPress: () =>
            planoService
              .excluir(planoAtivo.id)
              .then(() => {
                setPlanoAtivo(null);
                carregarPlanos();
              })
              .catch((e) => alert(e.message)),
        },
      ],
    );
  }

  function excluirRefeicao(refeicao) {
    planoService
      .removerRefeicao(planoAtivo.id, refeicao.id)
      .then(() => recarregarPlano(planoAtivo.id))
      .catch((e) => alert(e.message));
  }

  // Ao tocar em um horário já preenchido: Editar troca a receita, Excluir remove.
  function opcoesDaRefeicao(refeicao, iso, tipoRefeicao) {
    Alert.alert(refeicao.receita.nome, rotuloTipo(tipoRefeicao), [
      { text: 'Editar', onPress: () => abrirBusca(iso, tipoRefeicao, refeicao.id) },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => excluirRefeicao(refeicao),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  function abrirBusca(data, tipoRefeicao, substituirId = null) {
    setSlotBusca({ data, tipoRefeicao, substituirId });
    setTextoBusca('');
    setResultados([]);
  }

  function fecharBusca() {
    setSlotBusca(null);
  }

  function buscarReceitas() {
    if (!textoBusca.trim()) return;
    setBuscando(true);
    receitaService
      .buscar(textoBusca.trim())
      .then(setResultados)
      .catch((e) => alert(e.message))
      .finally(() => setBuscando(false));
  }

  // Coloca a receita (já salva no nosso banco) no horário escolhido.
  // Se for uma edição, remove a receita antiga antes.
  function salvarNoSlot(receitaId) {
    const { data, tipoRefeicao, substituirId } = slotBusca;
    const antes = substituirId ? planoService.removerRefeicao(planoAtivo.id, substituirId) : Promise.resolve();
    return antes
      .then(() =>
        planoService.adicionarRefeicao(planoAtivo.id, { receitaId, data, tipoRefeicao }),
      )
      .then(() => receitaService.registrarRecente(receitaId))
      .then(() => {
        setSlotBusca(null);
        recarregarPlano(planoAtivo.id);
        carregarRecentes();
      });
  }

  function usarReceitaRecente(receita) {
    setSalvando(true);
    salvarNoSlot(receita.id)
      .catch((e) => alert(e.message))
      .finally(() => setSalvando(false));
  }

  function escolherResultado(resultado) {
    setSalvando(true);
    receitaService
      .importar(resultado.id)
      .then((receita) => salvarNoSlot(receita.id))
      .catch((e) => alert(e.message))
      .finally(() => setSalvando(false));
  }

  // Calendário do plano, em semanas.
  const dias = planoAtivo ? diasDoPeriodo(planoAtivo.dataInicio, planoAtivo.dataFim) : [];
  const semanas = agruparSemanas(dias);
  const semana = semanas[semanaIndice] ?? [];
  const primeiroDaSemana = semana.find((d) => d);
  const ultimoDaSemana = [...semana].reverse().find((d) => d);

  function refeicaoNoSlot(iso, tipo) {
    return planoAtivo?.refeicoes.find((r) => r.data === iso && r.tipoRefeicao === tipo) ?? null;
  }

  const buscaData = slotBusca ? parseData(slotBusca.data) : null;

  // Setas para a semana anterior e a próxima. Aparecem em cima e embaixo da semana.
  function renderSetas() {
    const noPrimeiro = semanaIndice === 0;
    const noUltimo = semanaIndice >= semanas.length - 1;
    return (
      <View style={styles.linhaSetas}>
        <TouchableOpacity
          style={[styles.seta, noPrimeiro && styles.setaDesabilitada]}
          disabled={noPrimeiro}
          onPress={() => setSemanaIndice((i) => i - 1)}
        >
          <Ionicons name="chevron-back" size={26} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.semanaContador}>
          {semanas.length > 0 ? `Semana ${semanaIndice + 1} de ${semanas.length}` : 'Sem semanas'}
        </Text>
        <TouchableOpacity
          style={[styles.seta, noUltimo && styles.setaDesabilitada]}
          disabled={noUltimo}
          onPress={() => setSemanaIndice((i) => i + 1)}
        >
          <Ionicons name="chevron-forward" size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Meus Planos</Text>
      <Text style={styles.subtitulo}>
        {usuario ? `Planos de ${usuario.nome}` : 'Organize suas refeições por período.'}
      </Text>

      {/* Criar plano */}
      <View style={styles.card}>
        <Text style={styles.secao}>Criar plano</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome (ex.: Semana leve)"
          placeholderTextColor={colors.placeholder}
          value={novoPlano.nome}
          onChangeText={(nome) => setNovoPlano({ ...novoPlano, nome })}
        />
        <CalendarioCampo
          rotulo="Início"
          placeholder="Escolher data"
          valor={novoPlano.dataInicio}
          onChange={(dataInicio) => setNovoPlano({ ...novoPlano, dataInicio })}
        />
        <CalendarioCampo
          rotulo="Fim"
          placeholder="Escolher data"
          valor={novoPlano.dataFim}
          minimo={novoPlano.dataInicio || undefined}
          onChange={(dataFim) => setNovoPlano({ ...novoPlano, dataFim })}
        />
        <TouchableOpacity style={styles.botao} onPress={criarPlano}>
          <Text style={styles.botaoTexto}>Criar plano</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de planos */}
      <View style={styles.card}>
        <Text style={styles.secao}>Seus planos</Text>
        {planos.length === 0 && <Text style={styles.vazio}>Nenhum plano criado ainda.</Text>}
        {planos.map((plano) => (
          <TouchableOpacity
            key={plano.id}
            style={[styles.itemPlano, planoAtivo?.id === plano.id && styles.itemPlanoAtivo]}
            onPress={() => abrirPlano(plano.id)}
          >
            <Text style={styles.itemPlanoNome}>{plano.nome}</Text>
            <Text style={styles.itemPlanoPeriodo}>
              {plano.dataInicio} até {plano.dataFim}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Plano selecionado: uma semana por vez */}
      {planoAtivo && (
        <View style={styles.card}>
          <View style={styles.cabecalhoPlano}>
            <Text style={styles.secao}>{planoAtivo.nome}</Text>
            <TouchableOpacity onPress={excluirPlano}>
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </TouchableOpacity>
          </View>

          {semanas.length === 0 && <Text style={styles.vazio}>Este plano não tem dias.</Text>}

          {semanas.length > 0 && renderSetas()}

          {semanas.length > 0 && (
            <View style={styles.semanaCard}>
              <Text style={styles.semanaTitulo}>
                {formatarCurto(primeiroDaSemana)} a {formatarCurto(ultimoDaSemana)}
              </Text>

              {/* Dias fora do plano não aparecem: a caixa tem só os dias do período. */}
              {semana.map((dia, posicao) => {
                if (!dia) return null;
                const iso = formatarIso(dia);
                return (
                  <View key={posicao} style={styles.diaCard}>
                    <Text style={styles.diaTitulo}>
                      {NOMES_DIAS[posicao]} {dia.getDate()}
                    </Text>

                    {TIPOS.map((tipo) => {
                      const refeicao = refeicaoNoSlot(iso, tipo.valor);
                      return (
                        <TouchableOpacity
                          key={tipo.valor}
                          style={styles.slot}
                          onPress={() =>
                            refeicao ? opcoesDaRefeicao(refeicao, iso, tipo.valor) : abrirBusca(iso, tipo.valor)
                          }
                        >
                          <Text style={styles.slotTipo}>{rotuloTipo(tipo.valor)}</Text>
                          {refeicao ? (
                            <Text style={styles.slotReceita} numberOfLines={1}>
                              {refeicao.receita.nome}
                            </Text>
                          ) : (
                            <Text style={styles.slotVazio}>+ adicionar</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          )}

          {semanas.length > 0 && renderSetas()}
        </View>
      )}

      {/* Janela por cima: pesquisa de receita para o horário escolhido */}
      <Modal visible={slotBusca !== null} animationType="slide" onRequestClose={fecharBusca}>
        <View style={styles.modal}>
          <View style={styles.modalCabecalho}>
            <TouchableOpacity onPress={fecharBusca}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.modalTitulos}>
              <Text style={styles.modalTitulo}>{slotBusca?.substituirId ? 'Trocar receita' : 'Escolher receita'}</Text>
              {slotBusca && buscaData && (
                <Text style={styles.modalSubtitulo}>
                  {NOMES_DIAS[buscaData.getDay()]} {formatarCurto(buscaData)} · {rotuloTipo(slotBusca.tipoRefeicao)}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.buscaLinha}>
            <TextInput
              style={[styles.input, styles.buscaInput]}
              placeholder="Pesquisar receita (em inglês)"
              placeholderTextColor={colors.placeholder}
              value={textoBusca}
              onChangeText={setTextoBusca}
              onSubmitEditing={buscarReceitas}
              returnKeyType="search"
            />
            <TouchableOpacity style={styles.botaoPequeno} onPress={buscarReceitas} disabled={buscando}>
              {buscando ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Ionicons name="search" size={20} color={colors.white} />
              )}
            </TouchableOpacity>
          </View>

          {salvando && <ActivityIndicator style={styles.carregando} color={colors.primary} />}

          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalConteudo}>
            {resultados.length > 0 && <Text style={styles.secao}>Resultados</Text>}
            {resultados.map((r) => (
              <View key={r.id} style={styles.resultado}>
                {r.image ? <Image source={{ uri: r.image }} style={styles.imagem} /> : null}
                <Text style={styles.resultadoTexto}>{r.title}</Text>
                <TouchableOpacity style={styles.botao} onPress={() => escolherResultado(r)} disabled={salvando}>
                  <Text style={styles.botaoTexto}>{slotBusca?.substituirId ? 'Trocar por esta' : 'Adicionar'}</Text>
                </TouchableOpacity>
              </View>
            ))}

            <Text style={[styles.secao, styles.subsecao]}>Escolhas recentes</Text>
            {recentes.length === 0 && <Text style={styles.vazio}>Nenhuma receita escolhida ainda.</Text>}
            <View style={styles.chips}>
              {recentes.map((r) => (
                <TouchableOpacity key={r.id} style={styles.chip} onPress={() => usarReceitaRecente(r)} disabled={salvando}>
                  <Text style={styles.chipTexto}>{r.nome}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const criarEstilos = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  conteudo: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },
  titulo: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitulo: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 5,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 20,
  },
  secao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },
  subsecao: {
    marginTop: 18,
  },
  vazio: {
    fontSize: 13,
    color: colors.textSecondary,
    marginVertical: 6,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    color: colors.text,
    fontSize: 14,
    backgroundColor: colors.white,
  },
  botao: {
    height: 46,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  botaoPequeno: {
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoTexto: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  itemPlano: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  itemPlanoAtivo: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  itemPlanoNome: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  itemPlanoPeriodo: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  cabecalhoPlano: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linhaSetas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  seta: {
    width: 56,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setaDesabilitada: {
    opacity: 0.25,
  },
  semanaContador: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  semanaCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 10,
    backgroundColor: colors.background,
  },
  semanaTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 6,
  },
  diaCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    marginBottom: 8,
  },
  diaTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  slot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 6,
    gap: 8,
  },
  slotTipo: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  slotReceita: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    color: colors.text,
  },
  slotVazio: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    color: colors.textSecondary,
  },
  modal: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 55,
  },
  modalCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  modalTitulos: {
    flex: 1,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  modalSubtitulo: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalConteudo: {
    paddingBottom: 40,
  },
  buscaLinha: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  buscaInput: {
    flex: 1,
  },
  carregando: {
    marginVertical: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  resultado: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    gap: 8,
  },
  imagem: {
    width: '100%',
    height: 140,
    borderRadius: 8,
  },
  resultadoTexto: {
    fontSize: 14,
    color: colors.text,
  },
});
