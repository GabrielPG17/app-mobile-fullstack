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

import { useTema } from '../context/TemaContext';
import { contaService } from '../services/api';

export default function ConfiguracoesScreen() {
  const { cores, escuro, definirEscuro } = useTema();
  const styles = useMemo(() => criarEstilos(cores), [cores]);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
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
      await contaService.alterarSenha(senhaAtual, novaSenha, confirmaSenha);
      setMsgSenha('Senha alterada com sucesso!');
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmaSenha('');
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
                Usa cores escuras nesta tela e no Perfil, mais confortáveis à noite.
              </Text>
            </View>

            <Switch
              value={escuro}
              onValueChange={definirEscuro}
              trackColor={{ false: cores.switchOff, true: cores.switchOn }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Modo escuro"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Segurança</Text>

          {msgSenha !== '' && <Text style={styles.sucesso}>{msgSenha}</Text>}
          {erroSenha !== '' && <Text style={styles.erro}>{erroSenha}</Text>}

          <Text style={styles.label}>Senha atual</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha atual"
            placeholderTextColor={cores.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={senhaAtual}
            onChangeText={setSenhaAtual}
          />

          <Text style={styles.label}>Nova senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Crie uma nova senha"
            placeholderTextColor={cores.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={novaSenha}
            onChangeText={setNovaSenha}
          />

          <Text style={styles.label}>Confirmar nova senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Repita a nova senha"
            placeholderTextColor={cores.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={confirmaSenha}
            onChangeText={setConfirmaSenha}
          />

          <TouchableOpacity
            style={[styles.botao, carregando && { opacity: 0.6 }]}
            onPress={alterarSenha}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>{carregando ? 'Alterando...' : 'Alterar senha'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const criarEstilos = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background, paddingHorizontal: 20, paddingTop: 20 },
    card: {
      backgroundColor: c.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c.border,
      padding: 20,
      marginBottom: 18,
    },
    cardTitulo: { fontSize: 17, fontWeight: 'bold', color: c.titulo, marginBottom: 16 },

    linha: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    linhaTitulo: { fontSize: 15, fontWeight: '600', color: c.text },
    linhaDescricao: { fontSize: 12, color: c.textSecondary, marginTop: 5, lineHeight: 18 },

    label: { fontSize: 13, fontWeight: '600', color: c.text, marginTop: 14, marginBottom: 8 },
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

    botao: {
      backgroundColor: c.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 22,
    },
    botaoTexto: { color: c.background, fontSize: 15, fontWeight: 'bold' },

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
