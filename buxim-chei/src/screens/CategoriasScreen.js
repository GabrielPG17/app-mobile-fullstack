
import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useTema } from '../context/TemaContext';

const categorias = [
  { id: 'entradas', nome: 'Entradas', emoji: '🥟' },
  { id: 'saladas', nome: 'Saladas', emoji: '🥗' },
  { id: 'sopas', nome: 'Sopas e caldos', emoji: '🍲' },
  { id: 'massas', nome: 'Massas', emoji: '🍝' },
  { id: 'carnes', nome: 'Carnes', emoji: '🥩' },
  { id: 'peixes', nome: 'Peixes e frutos do mar', emoji: '🐟' },
  { id: 'lanches', nome: 'Lanches e salgados', emoji: '🥪' },
  { id: 'sobremesas', nome: 'Sobremesas', emoji: '🍮' },
  { id: 'bebidas', nome: 'Bebidas', emoji: '🍹' },
];

export default function CategoriasScreen({ navigation }) {
  const { cores: colors } = useTema();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  function abrirCategoria(categoria) {
    navigation.navigate('Receitas', {
      categoria: categoria.nome,
      categoriaId: categoria.id,
    });
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={categorias}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => abrirCategoria(item)}
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.nome}>{item.nome}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const criarEstilos = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  lista: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    margin: 6,
    minHeight: 125,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 3,
  },
  emoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  nome: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
    textAlign: 'center',
  },
});
