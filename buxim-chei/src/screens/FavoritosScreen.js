
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useTema } from '../context/TemaContext';
import { favoritoService } from '../services/api';

export default function FavoritosScreen({ navigation }) {
  const { cores } = useTema();

  const [favoritos, setFavoritos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [removendoId, setRemovendoId] = useState(null);

  const estilos = criarEstilos(cores);

  const carregarFavoritos = useCallback(async (atualizacao = false) => {
    try {
      if (atualizacao) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      const resposta = await favoritoService.listar();

      setFavoritos(Array.isArray(resposta) ? resposta : []);
    } catch (erro) {
      console.log('Erro ao carregar favoritos:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível carregar seus favoritos. Tente novamente.'
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  function abrirReceita(item) {
    navigation.navigate('Receitas', {
      receitaFavoritaId: item.receitaId,
    });
  }

  function confirmarRemocao(item) {
    Alert.alert(
      'Remover dos favoritos',
      `Deseja remover "${item.nomeReceita}" dos seus favoritos?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removerFavorito(item),
        },
      ]
    );
  }

  async function removerFavorito(item) {
    try {
      setRemovendoId(item.receitaId);

      await favoritoService.remover(item.receitaId);

      setFavoritos((listaAtual) =>
        listaAtual.filter(
          (favorito) => favorito.receitaId !== item.receitaId
        )
      );

      Alert.alert('Sucesso', 'Receita removida dos favoritos.');
    } catch (erro) {
      console.log('Erro ao remover favorito:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível remover essa receita dos favoritos.'
      );
    } finally {
      setRemovendoId(null);
    }
  }

  function renderFavorito({ item }) {
    return (
      <TouchableOpacity
        style={estilos.card}
        activeOpacity={0.85}
        onPress={() => abrirReceita(item)}
      >
        {item.imagem ? (
          <Image
            source={{ uri: item.imagem }}
            style={estilos.imagem}
            resizeMode="cover"
          />
        ) : (
          <View style={estilos.imagemSemFoto}>
            <Ionicons
              name="restaurant-outline"
              size={35}
              color={cores.textSecondary}
            />
          </View>
        )}

        <View style={estilos.conteudoCard}>
          <Text style={estilos.nomeReceita} numberOfLines={2}>
            {item.nomeReceita || 'Receita sem nome'}
          </Text>

          <Text style={estilos.textoAjuda}>
            Toque para ver a receita
          </Text>
        </View>

        <TouchableOpacity
          style={estilos.botaoRemover}
          onPress={() => confirmarRemocao(item)}
          disabled={removendoId === item.receitaId}
        >
          {removendoId === item.receitaId ? (
            <ActivityIndicator
              size="small"
              color={cores.primary}
            />
          ) : (
            <Ionicons
              name="heart"
              size={24}
              color="#E53935"
            />
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  if (carregando) {
    return (
      <SafeAreaView style={estilos.container}>
        <View style={estilos.carregando}>
          <ActivityIndicator
            size="large"
            color={cores.primary}
          />

          <Text style={estilos.textoCarregando}>
            Carregando favoritos...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Meus Favoritos</Text>

        <Text style={estilos.subtitulo}>
          Suas receitas favoritas estão aqui.
        </Text>
      </View>

      {favoritos.length === 0 ? (
        <View style={estilos.vazio}>
          <Ionicons
            name="heart-outline"
            size={75}
            color={cores.textSecondary}
          />

          <Text style={estilos.tituloVazio}>
            Nenhum favorito ainda
          </Text>

          <Text style={estilos.textoVazio}>
            Quando você favoritar uma receita, ela aparecerá aqui.
          </Text>

          <TouchableOpacity
            style={estilos.botaoReceitas}
            onPress={() => navigation.navigate('Receitas')}
          >
            <Text style={estilos.textoBotaoReceitas}>
              Explorar receitas
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoritos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderFavorito}
          contentContainerStyle={estilos.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarFavoritos(true)}
              colors={[cores.primary]}
              tintColor={cores.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

function criarEstilos(cores) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: cores.background,
    },

    cabecalho: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 15,
    },

    titulo: {
      fontSize: 26,
      fontWeight: 'bold',
      color: cores.text,
    },

    subtitulo: {
      fontSize: 14,
      color: cores.textSecondary,
      marginTop: 6,
    },

    lista: {
      paddingHorizontal: 15,
      paddingBottom: 20,
    },

    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: cores.white,
      borderRadius: 14,
      marginBottom: 14,
      padding: 10,
      borderWidth: 1,
      borderColor: cores.border,
    },

    imagem: {
      width: 90,
      height: 90,
      borderRadius: 10,
      backgroundColor: cores.border,
    },

    imagemSemFoto: {
      width: 90,
      height: 90,
      borderRadius: 10,
      backgroundColor: cores.background,
      alignItems: 'center',
      justifyContent: 'center',
    },

    conteudoCard: {
      flex: 1,
      paddingHorizontal: 12,
    },

    nomeReceita: {
      fontSize: 16,
      fontWeight: 'bold',
      color: cores.text,
    },

    textoAjuda: {
      fontSize: 12,
      color: cores.textSecondary,
      marginTop: 7,
    },

    botaoRemover: {
      width: 40,
      height: 45,
      alignItems: 'center',
      justifyContent: 'center',
    },

    carregando: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    textoCarregando: {
      color: cores.textSecondary,
      marginTop: 12,
      fontSize: 14,
    },

    vazio: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 35,
    },

    tituloVazio: {
      fontSize: 20,
      fontWeight: 'bold',
      color: cores.text,
      marginTop: 18,
    },

    textoVazio: {
      fontSize: 14,
      color: cores.textSecondary,
      textAlign: 'center',
      marginTop: 10,
      lineHeight: 21,
    },

    botaoReceitas: {
      backgroundColor: cores.primary,
      paddingHorizontal: 22,
      paddingVertical: 12,
      borderRadius: 10,
      marginTop: 22,
    },

    textoBotaoReceitas: {
      color: '#FFFFFF',
      fontWeight: 'bold',
      fontSize: 14,
    },
  });
}
