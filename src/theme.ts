import { createContext, useContext } from 'react';

const base = {
  coin: '#e3a92c', coinDk: '#a8761a',
  good: '#3c9a5b', bad: '#d4483b', warn: '#e08a1e', sky: '#5aa0e6', skyDk: '#2f6fb4',
  leaf: '#4ea865', red: '#d64b4b', redDk: '#9e2f2f',
  cFood: '#e07b39', cMove: '#4f86d9', cFun: '#b45fc8', cShop: '#d4507a', cBills: '#5a9e8f', cOther: '#9a9aa2',
};

export const light = {
  ...base,
  bg: '#ececea', card: '#ffffff', ink: '#1b1b1d', muted: '#8a8a90', line: '#d9d9dc',
  snout: '#f3a9bb', cheek: '#f7c6d2', wool: '#f4f1ea', dark: false,
};

export const dark: Theme = {
  ...base,
  bg: '#121214', card: '#1d1d21', ink: '#ededee', muted: '#8c8c95', line: '#34343a',
  snout: '#d9869a', cheek: '#8a4a5a', wool: '#d8d4ca', dark: true,
};

export type Theme = typeof light;

export const fonts = {
  pixel: 'Silkscreen_400Regular',
  num: 'DotGothic16_400Regular',
  body: 'IBMPlexMono_400Regular',
  bodyMed: 'IBMPlexMono_500Medium',
  bodyBold: 'IBMPlexMono_600SemiBold',
};

export const ThemeCtx = createContext<Theme>(light);
export const useTheme = () => useContext(ThemeCtx);
