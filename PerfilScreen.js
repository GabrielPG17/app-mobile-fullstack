import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { useTema } from '../context/TemaContext';
import CalendarioCampo, { paraExibicao } from '../components/CalendarioCampo';
import { perfilService, limparUsuario } from '../services/api';

const SUGESTOES_OBJETIVO = [
  'Emagrecimento',
  'Ganho de massa',
  'Manutenção do peso',
  'Alimentação saudável',
];

const VAZIO = { nome: '', bio: '', dataNascimento: '', objetivo: '', preferencias: '' };

function getIniciais(nome) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

function hojeIso() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export default function PerfilScreen({ navigation }) {
  const { cores } = useTema();
  const styles = useMemo(() => criarEstilos(cores), [cores]);

  const [email, setEmail] = useState('');
  const [dados, setDados] = useState(VAZIO);
  const [rascunho, setRascunho] = useState(VAZIO);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [errosCampos, setErrosCampos] = useState({});
  const [mensagem, setMensagem] = useState('');

  function aplicarPerfil(p) {
    setEmail(p.email ?? '');
    setDados({
      nome: p.nome ?? '',
      bio: p.bio ?? '',
      dataNascimento: p.dataNascimento ?? '',
      objetivo: p.objetivo ?? '',
      preferencias: p.preferencias ?? '',
    });
  }

  // Busca o perfil sempre que a aba ganha foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      perfilService
        .buscar()
        .then((p) => ativo && aplicarPerfil(p))
        .catch((e) => ativo && setErro(e.message))
        .finally(() => ativo && setCarregando(false));
      return () => {
        ativo = false;
      };
    }, [])
  );

  function atualizarRascunho(campo, valor) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }));
  }

  function editar() {
    setRascunho(dados);
    setErrosCampos({});
    setMensagem('');
    setErro('');
    setEditando(true);
  }

  function cancelar() {
    setEditando(false);
    setErro('');
  }

  async function salvar() {
    if (rascunho.nome.trim() === '') {
      setErrosCampos({ nome: 'Informe seu nome.' });
      return;
    }

    setSalvando(true);
    setErro('');
    setErrosCampos({});

    try {
      const atualizado = await perfilService.atualizar({
        nome: rascunho.nome.trim(),
        bio: rascunho.bio.trim(),
        dataNascimento: rascunho.dataNascimento || null,
        objetivo: rascunho.objetivo || null,
        preferencias: rascunho.preferencias.trim(),
      });
      aplicarPerfil(atualizado);
      setEditando(false);
      setMensagem('Perfil atualizado com sucesso!');
    } catch (e) {
      if (e.campos) setErrosCampos(e.campos);
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  function sair() {
    limparUsuario();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  }

  const perfilCarregado = dados.nome !== '';

  function ErroCampo({ campo }) {
    return errosCampos[campo] ? <Text style={styles.erroCampo}>{errosCampos[campo]}</Text> : null;
  }

  function Linha({ rotulo, valor }) {
    return (
      <View style={styles.linha}>
        <Text style={styles.linhaRotulo}>{rotulo}</Text>
        <Text style={styles.linhaValor}>{valor}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: cores.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 30 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Meu Perfil</Text>
            <Text style={styles.subtitle}>Veja e atualize os dados da sua conta.</Text>
          </View>

          <TouchableOpacity
            style={styles.iconeBotao}
            onPress={() => navigation.navigate('Configuracoes')}
            accessibilityLabel="Abrir configurações"
          >
            <Ionicons name="settings-outline" size={22} color={cores.primary} />
          </TouchableOpacity>
        </View>

        {carregando && <ActivityIndicator color={cores.primary} style={{ marginTop: 30 }} />}

        {!carregando && erro !== '' && !perfilCarregado && (
          <Text style={styles.erro}>{erro}</Text>
        )}

        {!carregando && perfilCarregado && (
          <>
            <View style={styles.resumo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTexto}>{getIniciais(dados.nome)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resumoNome}>{dados.nome}</Text>
                <Text style={styles.resumoEmail}>{email}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitulo}>Dados pessoais</Text>
                {!editando && (
                  <TouchableOpacity style={styles.botaoSecundario} onPress={editar}>
                    <Text style={styles.botaoSecundarioTexto}>Editar perfil</Text>
                  </TouchableOpacity>
                )}
              </View>

              {erro !== '' && editando && <Text style={styles.erro}>{erro}</Text>}
              {mensagem !== '' && !editando && <Text style={styles.sucesso}>{mensagem}</Text>}

              {editando ? (
                <View>
                  <Text style={styles.label}>Nome completo</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite seu nome"
                    placeholderTextColor={cores.placeholder}
                    value={rascunho.nome}
                    onChangeText={(v) => atualizarRascunho('nome', v)}
                  />
                  <ErroCampo campo="nome" />

                  <Text style={styles.label}>E-mail</Text>
                  <TextInput style={[styles.input, styles.inputDesabilitado]} value={email} editable={false} />
                  <Text style={styles.dica}>
                    O e-mail identifica sua conta e não pode ser alterado aqui.
                  </Text>

                  <View style={{ marginTop: 18 }}>
                    <CalendarioCampo
                      rotulo="Data de nascimento"
                      valor={rascunho.dataNascimento}
                      onChange={(v) => atualizarRascunho('dataNascimento', v)}
                      maximo={hojeIso()}
                      placeholder="Selecione a data"
                    />
                  </View>
                  <ErroCampo campo="dataNascimento" />

                  <Text style={styles.label}>Objetivo alimentar</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex.: Emagrecimento"
                    placeholderTextColor={cores.placeholder}
                    value={rascunho.objetivo}
                    onChangeText={(v) => atualizarRascunho('objetivo', v)}
                  />
                  <View style={styles.chips}>
                    {SUGESTOES_OBJETIVO.map((o) => (
                      <TouchableOpacity
                        key={o}
                        style={[styles.chip, rascunho.objetivo === o && styles.chipAtivo]}
                        onPress={() => atualizarRascunho('objetivo', o)}
                      >
                        <Text style={[styles.chipTexto, rascunho.objetivo === o && styles.chipTextoAtivo]}>
                          {o}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <ErroCampo campo="objetivo" />

                  <Text style={styles.label}>Preferências e restrições alimentares</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Ex.: sem lactose, vegetariano, não gosto de coentro"
                    placeholderTextColor={cores.placeholder}
                    value={rascunho.preferencias}
                    onChangeText={(v) => atualizarRascunho('preferencias', v)}
                    multiline
                    textAlignVertical="top"
                  />
                  <ErroCampo campo="preferencias" />

                  <Text style={styles.label}>Sobre você</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Conte um pouco sobre seu gosto na cozinha"
                    placeholderTextColor={cores.placeholder}
                    value={rascunho.bio}
                    onChangeText={(v) => atualizarRascunho('bio', v)}
                    multiline
                    textAlignVertical="top"
                  />
                  <ErroCampo campo="bio" />

                  <TouchableOpacity
                    style={[styles.botao, salvando && { opacity: 0.6 }]}
                    onPress={salvar}
                    disabled={salvando}
                  >
                    <Text style={styles.botaoTexto}>{salvando ? 'Salvando...' : 'Salvar alterações'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.botaoSecundario, styles.botaoCancelar]} onPress={cancelar}>
                    <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <Linha rotulo="Nome completo" valor={dados.nome} />
                  <Linha rotulo="E-mail" valor={email} />
                  <Linha
                    rotulo="Data de nascimento"
                    valor={paraExibicao(dados.dataNascimento) || 'Não informada.'}
                  />
                  <Linha rotulo="Objetivo alimentar" valor={dados.objetivo || 'Não informado.'} />
                  <Linha rotulo="Preferências e restrições" valor={dados.preferencias || 'Nenhuma informada.'} />
                  <Linha rotulo="Sobre você" valor={dados.bio || 'Nenhuma descrição adicionada.'} />
                </View>
              )}
            </View>

            <TouchableOpacity style={styles.sair} onPress={sair}>
              <Ionicons name="log-out-outline" size={20} color={cores.danger} />
              <Text style={styles.sairTexto}>Sair da conta</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const criarEstilos = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background, paddingHorizontal: 20 },
    header: { marginTop: 55, marginBottom: 22, flexDirection: 'row', alignItems: 'center', gap: 12 },
    pageTitle: { fontSize: 23, fontWeight: 'bold', color: c.text },
    subtitle: { fontSize: 13, color: c.textSecondary, marginTop: 5 },
    iconeBotao: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: c.white,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    resumo: {
      backgroundColor: c.banner,
      borderRadius: 17,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      marginBottom: 20,
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarTexto: { color: c.background, fontSize: 24, fontWeight: 'bold' },
    resumoNome: { fontSize: 19, fontWeight: 'bold', color: c.text },
    resumoEmail: { fontSize: 13, color: c.textSecondary, marginTop: 4 },

    card: {
      backgroundColor: c.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c.border,
      padding: 20,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 18,
      gap: 10,
    },
    cardTitulo: { fontSize: 17, fontWeight: 'bold', color: c.titulo },

    linha: { marginBottom: 16 },
    linhaRotulo: { fontSize: 12, fontWeight: '600', color: c.textSecondary, marginBottom: 4 },
    linhaValor: { fontSize: 15, color: c.text, lineHeight: 22 },

    label: { fontSize: 13, fontWeight: '600', color: c.text, marginTop: 18, marginBottom: 8 },
    input: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      backgroundColor: c.inputBg,
      color: c.text,
      paddingHorizontal: 13,
      paddingVertical: 12,
      fontSize: 14,
    },
    inputDesabilitado: { opacity: 0.6 },
    textarea: { minHeight: 90 },
    dica: { fontSize: 12, color: c.textSecondary, marginTop: 6 },
    erroCampo: { fontSize: 12, color: c.danger, marginTop: 6 },

    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    chip: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 7,
    },
    chipAtivo: { backgroundColor: c.primaryLight, borderColor: c.primary },
    chipTexto: { fontSize: 12, color: c.text, fontWeight: '600' },
    chipTextoAtivo: { color: c.primary },

    botao: {
      backgroundColor: c.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 24,
    },
    botaoTexto: { color: c.background, fontSize: 15, fontWeight: 'bold' },
    botaoSecundario: {
      borderWidth: 1,
      borderColor: c.primary,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 9,
      alignItems: 'center',
    },
    botaoCancelar: { marginTop: 12, paddingVertical: 13 },
    botaoSecundarioTexto: { color: c.primary, fontSize: 14, fontWeight: '600' },

    erro: {
      backgroundColor: c.erroBg,
      color: c.erroTexto,
      padding: 12,
      borderRadius: 8,
      fontSize: 13,
      marginBottom: 16,
      overflow: 'hidden',
    },
    sucesso: {
      backgroundColor: c.sucessoBg,
      color: c.sucessoTexto,
      padding: 12,
      borderRadius: 8,
      fontSize: 13,
      marginBottom: 16,
      overflow: 'hidden',
    },

    sair: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 22,
      paddingVertical: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.danger,
    },
    sairTexto: { color: c.danger, fontSize: 15, fontWeight: '600' },
  });
