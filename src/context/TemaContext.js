import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { temaClaro, temaEscuro } from '../styles/temas';

const CHAVE_TEMA = 'receitasja-tema';

const TemaContext = createContext({
  escuro: false,
  cores: temaClaro,
  definirEscuro: () => {},
});

export function TemaProvider({ children }) {
  const [escuro, setEscuro] = useState(false);
  const [carregado, setCarregado] = useState(false);

  // Lê a escolha salva quando o app abre (equivale ao localStorage da web).
  useEffect(() => {
    AsyncStorage.getItem(CHAVE_TEMA)
      .then((valor) => setEscuro(valor === 'escuro'))
      .catch(() => {})
      .finally(() => setCarregado(true));
  }, []);

  const definirEscuro = useCallback((valor) => {
    setEscuro(valor);
    AsyncStorage.setItem(CHAVE_TEMA, valor ? 'escuro' : 'claro').catch(() => {});
  }, []);

  const valor = useMemo(
    () => ({ escuro, cores: escuro ? temaEscuro : temaClaro, definirEscuro }),
    [escuro, definirEscuro]
  );

  // Evita piscar o tema claro antes de ler o tema salvo.
  if (!carregado) return null;

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export function useTema() {
  return useContext(TemaContext);
}
