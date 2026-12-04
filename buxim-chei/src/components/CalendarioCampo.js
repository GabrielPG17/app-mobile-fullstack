import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTema } from '../context/TemaContext';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const LETRAS_DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// O valor interno é AAAA-MM-DD (formato do back). Na tela aparece DD/MM/AAAA.
export function paraExibicao(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function parseIso(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function paraIso(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// Comparar strings AAAA-MM-DD funciona em ordem cronológica.
export default function CalendarioCampo({ rotulo, valor, onChange, minimo, maximo, placeholder }) {
  const { cores: colors } = useTema();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [aberto, setAberto] = useState(false);
  const [mes, setMes] = useState(new Date());

  function abrir() {
    const base = valor ? parseIso(valor) : minimo ? parseIso(minimo) : new Date();
    setMes(new Date(base.getFullYear(), base.getMonth(), 1));
    setAberto(true);
  }

  function dentroDoLimite(iso) {
    if (minimo && iso < minimo) return false;
    if (maximo && iso > maximo) return false;
    return true;
  }

  function escolher(dia) {
    const iso = paraIso(new Date(mes.getFullYear(), mes.getMonth(), dia));
    if (!dentroDoLimite(iso)) return;
    onChange(iso);
    setAberto(false);
  }

  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const espacos = mes.getDay();
  const celulas = [
    ...Array(espacos).fill(null),
    ...Array.from({ length: diasNoMes }, (_, i) => i + 1),
  ];

  return (
    <View style={styles.campo}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}

      <TouchableOpacity style={styles.entrada} onPress={abrir}>
        <Text style={valor ? styles.valor : styles.placeholder}>
          {valor ? paraExibicao(valor) : placeholder}
        </Text>
        <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
        <TouchableOpacity style={styles.fundo} activeOpacity={1} onPress={() => setAberto(false)}>
          <TouchableOpacity activeOpacity={1} style={styles.caixa}>
            <View style={styles.cabecalho}>
              <TouchableOpacity onPress={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}>
                <Ionicons name="chevron-back" size={22} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.mes}>
                {MESES[mes.getMonth()]} {mes.getFullYear()}
              </Text>
              <TouchableOpacity onPress={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}>
                <Ionicons name="chevron-forward" size={22} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.linha}>
              {LETRAS_DIAS.map((letra, i) => (
                <Text key={i} style={styles.letra}>
                  {letra}
                </Text>
              ))}
            </View>

            <View style={styles.grade}>
              {celulas.map((dia, i) => {
                if (!dia) return <View key={i} style={styles.celula} />;
                const iso = paraIso(new Date(mes.getFullYear(), mes.getMonth(), dia));
                const selecionado = iso === valor;
                const desabilitado = !dentroDoLimite(iso);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.celula, selecionado && styles.celulaSelecionada]}
                    onPress={() => escolher(dia)}
                    disabled={desabilitado}
                  >
                    <Text
                      style={[
                        styles.numero,
                        selecionado && styles.numeroSelecionado,
                        desabilitado && styles.numeroDesabilitado,
                      ]}
                    >
                      {dia}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity onPress={() => setAberto(false)}>
              <Text style={styles.fechar}>Fechar</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const criarEstilos = (colors) => StyleSheet.create({
  campo: {
    marginBottom: 10,
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  entrada: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valor: {
    fontSize: 14,
    color: colors.text,
  },
  placeholder: {
    fontSize: 14,
    color: colors.placeholder,
  },
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  caixa: {
    width: '90%',
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mes: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  linha: {
    flexDirection: 'row',
  },
  letra: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  celula: {
    width: '14.2857%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celulaSelecionada: {
    backgroundColor: colors.primary,
    borderRadius: 20,
  },
  numero: {
    fontSize: 14,
    color: colors.text,
  },
  numeroSelecionado: {
    color: colors.white,
    fontWeight: 'bold',
  },
  numeroDesabilitado: {
    color: colors.desabilitado,
  },
  fechar: {
    textAlign: 'center',
    color: colors.primary,
    fontWeight: 'bold',
    marginTop: 12,
    fontSize: 14,
  },
});
