
import React from 'react';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import CadastroScreen from '../screens/CadastroScreen';
import HomeScreen from '../screens/HomeScreen';
import ReceitasScreen from '../screens/ReceitasScreen';
import FavoritosScreen from '../screens/FavoritosScreen';
import CategoriasScreen from '../screens/CategoriasScreen';
import PlanosScreen from '../screens/PlanosScreen';
import PerfilScreen from '../screens/PerfilScreen';
import ConfiguracoesScreen from '../screens/ConfiguracoesScreen';

import { useTema } from '../context/TemaContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { cores: colors } = useTema();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: colors.white,
          borderTopColor: colors.border,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },

        tabBarIcon: ({ color, size }) => {
          const icons = {
            Inicio: 'home-outline',
            Receitas: 'restaurant-outline',
            Favoritos: 'heart-outline',
            Categorias: 'grid-outline',
            Planos: 'calendar-outline',
            Perfil: 'person-outline',
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Receitas" component={ReceitasScreen} />
      <Tab.Screen name="Favoritos" component={FavoritosScreen} />
      <Tab.Screen name="Categorias" component={CategoriasScreen} />
      <Tab.Screen name="Planos" component={PlanosScreen} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { cores: colors } = useTema();

  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
      />

      <Stack.Screen
        name="Cadastro"
        component={CadastroScreen}
      />

      <Stack.Screen
        name="Principal"
        component={MainTabs}
      />

      <Stack.Screen
        name="Categorias"
        component={CategoriasScreen}
        options={{ headerShown: true, title: 'Categorias' }}
      />

      <Stack.Screen
        name="Configuracoes"
        component={ConfiguracoesScreen}
        options={{
          headerShown: true,
          title: 'Configurações',
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text },
        }}
      />
    </Stack.Navigator>
  );
}
