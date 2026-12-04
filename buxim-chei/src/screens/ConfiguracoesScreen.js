import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Switch,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTema } from '../context/TemaContext';
import { contaService } from '../services/api';

export default function ConfiguracoesScreen() {
  const { cores, escuro, definirEscuro } = useTema();
  const styles = useMemo(() => criarEstilos(cores), [cores]);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');

  const [mostrarSenhaAtual, setMostrarSenhaAtual] = useState(false);
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  const [mostrarConfirmaSenha, setMostrarConfirmaSenha] = useState(false);

  const [erroSenha, setErroSenha] = useState('');
  const [msgSenha, setMsgSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function alterarSenha() {
    setErroSenha('');
    setMsgSenha('');

    if (!senhaAtual) {
      setErroSenha('Informe sua senha atual.');
      return;
    }

    if (novaSenha.length < 6) {
      setErroSenha('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmaSenha) {
      setErroSenha('A confirmação não corresponde à nova senha.');
      return;
    }

    setCarregando(true);

    try {
      await contaService.alterarSenha(
        senhaAtual,
        novaSenha,
        confirmaSenha
      );

      setMsgSenha('Senha alterada com sucesso!');

      setSenhaAtual('');
      setNovaSenha('');
      setConfirmaSenha('');

      setMostrarSenhaAtual(false);
      setMostrarNovaSenha(false);
      setMostrarConfirmaSenha(false);
    } catch (e) {
      setErroSenha(e.message || 'Não foi possível alterar a senha.');
    } finally {
      setCarregando(false);
    }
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
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Aparência</Text>

          <View style={styles.linha}>
            <View style={{ flex: 1 }}>
              <Text style={styles.linhaTitulo}>Modo escuro</Text>

              <Text style={styles.linhaDescricao}>
                Usa cores escuras em todo o aplicativo, mais confortáveis à noite.
              </Text>
            </View>

            <Switch
              value={escuro}
              onValueChange={definirEscuro}
              trackColor={{
                false: cores.switchOff,
                true: cores.switchOn,
              }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Modo escuro"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Segurança</Text>

          {msgSenha !== '' && (
            <Text style={styles.sucesso}>{msgSenha}</Text>
          )}

          {erroSenha !== '' && (
            <Text style={styles.erro}>{erroSenha}</Text>
          )}

          <Text style={styles.label}>Senha atual</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.inputSenha}
              placeholder="Digite sua senha atual"
              placeholderTextColor={cores.placeholder}
              secureTextEntry={!mostrarSenhaAtual}
              autoCapitalize="none"
              value={senhaAtual}
              onChangeText={setSenhaAtual}
            />

            <TouchableOpacity
              style={styles.botaoOlho}
              onPress={() => setMostrarSenhaAtual(!mostrarSenhaAtual)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={mostrarSenhaAtual ? 'eye-off' : 'eye'}
                size={22}
                color={cores.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Nova senha</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.inputSenha}
              placeholder="Crie uma nova senha"
              placeholderTextColor={cores.placeholder}
              secureTextEntry={!mostrarNovaSenha}
              autoCapitalize="none"
              value={novaSenha}
              onChangeText={setNovaSenha}
            />

            <TouchableOpacity
              style={styles.botaoOlho}
              onPress={() => setMostrarNovaSenha(!mostrarNovaSenha)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={mostrarNovaSenha ? 'eye-off' : 'eye'}
                size={22}
                color={cores.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirmar nova senha</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.inputSenha}
              placeholder="Repita a nova senha"
              placeholderTextColor={cores.placeholder}
              secureTextEntry={!mostrarConfirmaSenha}
              autoCapitalize="none"
              value={confirmaSenha}
              onChangeText={setConfirmaSenha}
            />

            <TouchableOpacity
              style={styles.botaoOlho}
              onPress={() => setMostrarConfirmaSenha(!mostrarConfirmaSenha)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={mostrarConfirmaSenha ? 'eye-off' : 'eye'}
                size={22}
                color={cores.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.botao, carregando && { opacity: 0.6 }]}
            onPress={alterarSenha}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>
              {carregando ? 'Alterando...' : 'Alterar senha'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const criarEstilos = (c) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: 20,
      paddingTop: 20,
    },

    card: {
      backgroundColor: c.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c.border,
      padding: 20,
      marginBottom: 18,
    },

    cardTitulo: {
      fontSize: 17,
      fontWeight: 'bold',
      color: c.titulo,
      marginBottom: 16,
    },

    linha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },

    linhaTitulo: {
      fontSize: 15,
      fontWeight: '600',
      color: c.text,
    },

    linhaDescricao: {
      fontSize: 12,
      color: c.textSecondary,
      marginTop: 5,
      lineHeight: 18,
    },

    label: {
      fontSize: 13,
      fontWeight: '600',
      color: c.text,
      marginTop: 14,
      marginBottom: 8,
    },

    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      backgroundColor: c.inputBg,
    },

    inputSenha: {
      flex: 1,
      color: c.text,
      paddingHorizontal: 13,
      paddingVertical: 12,
      fontSize: 14,
    },

    botaoOlho: {
      paddingHorizontal: 13,
      paddingVertical: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },

    botao: {
      backgroundColor: c.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 22,
    },

    botaoTexto: {
      color: c.background,
      fontSize: 15,
      fontWeight: 'bold',
    },

    erro: {
      backgroundColor: c.erroBg,
      color: c.erroTexto,
      padding: 12,
      borderRadius: 8,
      fontSize: 13,
      overflow: 'hidden',
    },

    sucesso: {
      backgroundColor: c.sucessoBg,
      color: c.sucessoTexto,
      padding: 12,
      borderRadius: 8,
      fontSize: 13,
      overflow: 'hidden',
    },
  });