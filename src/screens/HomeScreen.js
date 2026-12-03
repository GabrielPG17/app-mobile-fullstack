
import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTema } from '../context/TemaContext';
import { lerUsuario } from '../services/api';

// Opções principais do aplicativo.
const opcoes = [
  {
    titulo: 'Minhas Receitas',
    descricao: 'Organize suas receitas favoritas.',
    icone: 'restaurant-outline',
    tela: 'Receitas',
  },
  {
    titulo: 'Categorias',
    descricao: 'Organize suas categorias de receitas.',
    icone: 'grid-outline',
    tela: 'Categorias',
  },
  {
    titulo: 'Meus Planos',
    descricao: 'Organize suas refeições durante a semana.',
    icone: 'calendar-outline',
    tela: 'Planos',
  },
];

export default function HomeScreen({ navigation }) {
  const { cores: colors } = useTema();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const usuario = lerUsuario();

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View>
          <Text style={styles.pageTitle}>Painel Inicial</Text>
          <Text style={styles.subtitle}>
            Organize sua alimentação de forma simples.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.userButton}
          onPress={() => navigation.navigate('Perfil')}
        >
          <Ionicons
            name="person-circle-outline"
            size={20}
            color={colors.primary}
          />

          <Text style={styles.userText}>
            Olá, {usuario?.nome ?? 'usuário'}!
          </Text>
        </TouchableOpacity>
      </View>

      {/* Banner de boas-vindas */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          Bem-vindo ao ReceitasJA!
        </Text>

        <Text style={styles.bannerDescription}>
          Descubra receitas, organize ingredientes e planeje suas refeições.
        </Text>
      </View>

      {/* Ferramentas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Acesse suas ferramentas
        </Text>

        {opcoes.map((item) => (
          <TouchableOpacity
            key={item.tela}
            style={styles.card}
            onPress={() => navigation.navigate(item.tela)}
          >
            <View style={styles.cardIcon}>
              <Ionicons
                name={item.icone}
                size={27}
                color={colors.primary}
              />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>
                {item.titulo}
              </Text>

              <Text style={styles.cardDescription}>
                {item.descricao}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={21}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Rodapé */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ReceitasJA - Organize sua alimentação.
        </Text>
      </View>
    </ScrollView>
  );
}

const criarEstilos = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
  },

  header: {
    marginTop: 55,
    marginBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  pageTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 5,
  },

  userButton: {
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  userText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },

  banner: {
    backgroundColor: colors.banner,
    borderRadius: 17,
    padding: 23,
    minHeight: 145,
    justifyContent: 'center',
  },

  bannerTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },

  bannerDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },

  section: {
    marginTop: 28,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 14,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardIcon: {
    width: 49,
    height: 49,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardContent: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 6,
  },

  cardDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  footer: {
    marginTop: 15,
    marginBottom: 25,
    alignItems: 'center',
  },

  footerText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});
