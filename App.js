import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import AppNavigator from './src/navigation/AppNavigator';
import { TemaProvider, useTema } from './src/context/TemaContext';

function AppComFundo() {
  const { escuro, cores } = useTema();

  // Faz o React Navigation usar as cores do tema (evita flash branco nas transições).
  const temaNavegacao = {
    ...(escuro ? DarkTheme : DefaultTheme),
    colors: {
      ...(escuro ? DarkTheme.colors : DefaultTheme.colors),
      primary: cores.primary,
      background: cores.background,
      card: cores.card,
      text: cores.text,
      border: cores.border,
    },
  };

  return (
    <NavigationContainer theme={temaNavegacao}>
      <StatusBar style={escuro ? 'light' : 'dark'} />
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <TemaProvider>
      <AppComFundo />
    </TemaProvider>
  );
}
