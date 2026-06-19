'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Box, InputBase, Paper, Typography, CircularProgress, ClickAwayListener, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface PlatformInfo {
  platform: { name: string };
}

interface GameSearchResult {
  id: number;
  name: string;
  background_image: string;
  platforms?: PlatformInfo[];
}

export default function GameSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GameSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 1. On récupère le thème pour gérer l'affichage dynamique
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Effet pour gérer la recherche en temps réel avec un système de "debounce"
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    setIsOpen(true);

    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/games/search?q=${encodeURIComponent(query)}`);
        
        if (res.ok) {
          const data = await res.json();
          const gamesArray = data.results || data.data || data;
          if (Array.isArray(gamesArray)) {
            setResults(gamesArray.slice(0, 6)); // On limite à 6 résultats
          }
        }
      } catch (error) {
        console.error("Erreur lors de la recherche de jeux :", error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelectGame = (gameId: number) => {
    setIsOpen(false);
    setQuery('');
    router.push(`/games/${gameId}`);
  };

  return (
    <ClickAwayListener onClickAway={() => setIsOpen(false)}>
      <Box sx={{ position: 'relative', width: '100%', maxWidth: 500, mx: 'auto' }}>
        
        {/* Champ de Saisie de Recherche */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            // Couleurs dynamiques selon le thème
            bgcolor: isDark ? '#0f172a' : '#f1f5f9',
            border: isOpen 
              ? '1px solid #38bdf8' 
              : `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`,
            borderRadius: '4px',
            px: 2,
            py: 0.5,
            transition: 'all 0.2s ease',
            boxShadow: isOpen ? '0 0 10px rgba(56, 189, 248, 0.2)' : 'none',
          }}
        >
          <SearchIcon sx={{ color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)', mr: 1, fontSize: 20 }} />
          <InputBase
            placeholder="Rechercher un jeu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
            fullWidth
            sx={{
              color: isDark ? '#fff' : '#0f172a',
              fontSize: '14px',
              fontFamily: 'sans-serif',
              '& .MuiInputBase-input::placeholder': {
                color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)',
                opacity: 1,
              },
            }}
          />
          {loading && <CircularProgress size={16} sx={{ color: '#38bdf8', ml: 1 }} />}
          
          <Box
            onClick={() => query.trim() && setIsOpen(true)}
            sx={{
              bgcolor: 'primary.main',
              color: 'white',        
              px: 1.5,
              py: 0.4, 
              borderRadius: '3px',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              ml: 1,
              userSelect: 'none',
              transition: 'background-color 0.2s',
              '&:hover': { bgcolor: '#0059b3' } 
            }}
          >
            OK
          </Box>
        </Box> {/* 👈 LA BALISE MANQUANTE ÉTAIT ICI ! */}

        {/* Menu Déroulant des Résultats */}
        {isOpen && (results.length > 0 || !loading) && (
          <Paper
            ref={dropdownRef}
            elevation={isDark ? 10 : 4}
            sx={{
              position: 'absolute',
              top: 'calc(100% + 5px)',
              left: 0,
              right: 0,
              // Fond dynamique de la liste déroulante
              bgcolor: isDark ? '#11151c' : '#ffffff',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
              borderRadius: '6px',
              maxHeight: '380px',
              overflowY: 'auto',
              zIndex: 9999,
              boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.6)' : '0 10px 25px rgba(0,0,0,0.1)',
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-track': { background: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)' },
              '&::-webkit-scrollbar-thumb': { background: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)', borderRadius: '10px' },
              '&::-webkit-scrollbar-thumb:hover': { background: '#38bdf8' },
            }}
          >
            {results.length > 0 ? (
              results.map((game) => {
                const platformList = game.platforms
                  ? game.platforms.map((p) => p.platform.name).join(', ')
                  : 'Multiplateforme';

                return (
                  <Box
                    key={game.id}
                    onClick={() => handleSelectGame(game.id)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      cursor: 'pointer',
                      borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)'}`,
                      transition: 'background-color 0.15s ease',
                      '&:hover': {
                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                      },
                    }}
                  >
                    {/* Miniature de gauche */}
                    <Box
                      component="img"
                      src={game.background_image || 'https://via.placeholder.com/45x45'}
                      alt={game.name}
                      sx={{
                        width: 44,
                        height: 44,
                        objectFit: 'cover',
                        borderRadius: '4px',
                        bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                      }}
                    />

                    {/* Contenu textuel */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        variant="body1"
                        noWrap
                        sx={{
                          color: isDark ? '#fff' : '#0f172a',
                          fontWeight: 600,
                          fontSize: '14px',
                          lineHeight: '1.2',
                          fontFamily: 'sans-serif'
                        }}
                      >
                        {game.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{
                          color: isDark ? 'rgba(148, 163, 184, 0.7)' : '#475569',
                          fontSize: '11px',
                          display: 'block',
                          mt: 0.5,
                          fontFamily: 'sans-serif'
                        }}
                      >
                        Jeu - {platformList}
                      </Typography>
                    </Box>
                  </Box>
                );
              })
            ) : (
              // Cas où aucun résultat n'est retourné par l'API
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)' }}>
                  Aucun jeu ne correspond à votre recherche.
                </Typography>
              </Box>
            )}
          </Paper>
        )}
      </Box>
    </ClickAwayListener>
  );
}