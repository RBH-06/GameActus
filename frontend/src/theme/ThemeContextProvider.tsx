'use client';

import React, { createContext, useState, useMemo, useContext } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// 1. On crée un contexte pour que n'importe quel bouton du site puisse changer le thème
export const ColorModeContext = createContext({ toggleColorMode: () => {} });

export function ThemeContextProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>('dark'); // Sombre par défaut

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
    }),
    [],
  );

  // 2. On définit notre palette globale de couleurs pour tout le site
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#007FFF', // Ton Bleu Moderne
          },
          background: {
            
            default: mode === 'dark' ? '#030712' : '#f5f5f7', 
           
            paper: mode === 'dark' ? '#111827' : '#ffffff',   
          },
          text: {
            primary: mode === 'dark' ? '#ffffff' : '#0f172a',
            secondary: mode === 'dark' ? '#9ca3af' : '#475569',
          },
        },
        typography: {
          fontFamily: '"Inter", "Montserrat", "Segoe UI", Roboto, Arial, sans-serif',
        },
      }),
    [mode],
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        {/* CssBaseline est la magie qui applique le background à tout le site ! */}
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}


export const useColorMode = () => useContext(ColorModeContext);