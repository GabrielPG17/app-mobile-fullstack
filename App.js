import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';
import { TemaProvider } from './src/context/TemaContext';

export default function App() {
  return (
    <TemaProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </TemaProvider>
  );
}
