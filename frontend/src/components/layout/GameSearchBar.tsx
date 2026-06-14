'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Box, InputBase, Paper, Typography, CircularProgress, ClickAwayListener } from '@mui/material';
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
        // 👈 C'EST ICI QUE TOUT EST RÉGLÉ : On appelle la route /search avec ?q=
        const res = await fetch(`http://localhost:5000/api/games/search?q=${encodeURIComponent(query)}`);
        
        if (res.ok) {
          const data = await res.json();
          // S'adapte aux différents formats de retour d'API possibles
          const gamesArray = data.results || data.data || data;
          if (Array.isArray(gamesArray)) {
            setResults(gamesArray.slice(0, 6)); // On limite à 6 résultats visibles pour correspondre à la capture
          }
        }
      } catch (error) {
        console.error("Erreur lors de la recherche de jeux :", error);
      } finally {
        setLoading(false);
      }
    }, 300); // Attend 300ms après la dernière lettre tapée avant de lancer la requête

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
            bgcolor: '#0f172a',
            border: isOpen ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.15)',
            borderRadius: '4px',
            px: 2,
            py: 0.5,
            transition: 'all 0.2s ease',
            boxShadow: isOpen ? '0 0 10px rgba(56, 189, 248, 0.2)' : 'none',
          }}
        >
          <SearchIcon sx={{ color: 'rgba(255,255,255,0.4)', mr: 1, fontSize: 20 }} />
          <InputBase
            placeholder="Rechercher un jeu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
            fullWidth
            sx={{
              color: '#fff',
              fontSize: '14px',
              fontFamily: 'sans-serif',
              '& .MuiInputBase-input::placeholder': {
                color: 'rgba(255,255,255,0.4)',
                opacity: 1,
              },
            }}
          />
          {loading && <CircularProgress size={16} sx={{ color: '#38bdf8', ml: 1 }} />}
          
          <Box
            onClick={() => query.trim() && setIsOpen(true)}
            sx={{
              bgcolor: '#38bdf8',
              color: '#0a0e17',
              px: 1.5,
              py: 0.2,
              borderRadius: '3px',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              ml: 1,
              userSelect: 'none',
              '&:hover': { bgcolor: '#0ea5e9' }
            }}
          >
            OK
          </Box>
        </Box>

        {/* Menu Déroulant des Résultats (Style JV.COM) */}
        {isOpen && (results.length > 0 || !loading) && (
          <Paper
            ref={dropdownRef}
            elevation={10}
            sx={{
              position: 'absolute',
              top: 'calc(100% + 5px)',
              left: 0,
              right: 0,
              bgcolor: '#11151c',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px',
              maxHeight: '380px',
              overflowY: 'auto',
              zIndex: 9999,
              boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
              // Design de la Scrollbar fine comme sur la capture
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-track': { background: 'rgba(0,0,0,0.2)' },
              '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.15)', borderRadius: '10px' },
              '&::-webkit-scrollbar-thumb:hover': { background: '#38bdf8' },
            }}
          >
            {results.length > 0 ? (
              results.map((game) => {
                // Formate la liste des plateformes : ex "Jeu - PC, PS5, Xbox Series"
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
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      transition: 'background-color 0.15s ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.05)',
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
                        bgcolor: 'rgba(255,255,255,0.05)'
                      }}
                    />

                    {/* Contenu textuel */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        variant="body1"
                        noWrap
                        sx={{
                          color: '#fff',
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
                          color: 'rgba(148, 163, 184, 0.7)',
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
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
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