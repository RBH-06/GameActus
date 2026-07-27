'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Box, Container, Typography, Card, CardContent, Skeleton, 
  TextField, Chip, Grid, CardMedia, Paper, CardActionArea 
} from '@mui/material';

interface Game {
  id: number | string;
  title: string;
  genre: string;
  image_url: string; 
  released?: string;
  release_date?: string;
  releaseDate?: string;
  released_at?: string;
  date_sortie?: string;
}

// Liste fixe des genres principaux
const GENRES_LIST = ['Tous', 'Sport', 'Tir', 'Course', 'Action', 'RPG', 'Aventure', 'Combat', 'Stratégie'];

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Tous');

  // Fonction utilitaire pour extraire et formater la date
  const getFormattedDate = (game: Game) => {
    const rawDate = game.release_date || game.released || game.releaseDate || game.released_at || game.date_sortie;
    
    if (!rawDate) return null;
    
    const parsedDate = new Date(rawDate);
    if (isNaN(parsedDate.getTime())) {
      return rawDate;
    }

    return parsedDate.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Re-déclenche l'appel API à chaque fois que `selectedGenre` change
  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let apiUrl = 'http://localhost:5000/api/games';
        if (selectedGenre !== 'Tous') {
          apiUrl += `?genre=${encodeURIComponent(selectedGenre)}`;
        }

        const response = await fetch(apiUrl);
        
        if (!response.ok) throw new Error(`Erreur réseau: ${response.status}`);
        
        const data = await response.json();
        
        setGames(data);
      } catch (err: any) {
        console.error("❌ Erreur lors de la récupération des jeux :", err.message);
        setError("Impossible de charger les jeux. Vérifie que le backend (port 5000) est allumé.");
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, [selectedGenre]);

  // Filtre de recherche texte en temps réel
  const filteredGames = games.filter(game => 
    game.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sélectionne 3 jeux mis en avant comme "Recommandations"
  const recommendedGames = filteredGames.slice(0, 3);
  const otherGames = filteredGames.slice(3);

  return (
    <Box sx={{ bgcolor: '#030712', minHeight: '100vh', color: 'white', py: 6 }}>
      <Container maxWidth="lg">
        
        {/* EN-TÊTE ET RECHERCHE */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            🎮 Catalogue & Recommandations
          </Typography>
          <Typography variant="body2" sx={{ color: '#9ca3af', mb: 4 }}>
            Explorez plus de 80 jeux par catégorie et découvrez de nouvelles pépites.
          </Typography>

          <TextField 
            fullWidth
            placeholder="Rechercher un jeu dans cette catégorie..."
            variant="outlined"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={loading}
            sx={{ 
              bgcolor: '#111827', borderRadius: 2, mb: 3,
              input: { color: 'white' },
              '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#374151' } }
            }}
          />

          {/* FILTRES PAR GENRE */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {GENRES_LIST.map(genre => (
              <Chip 
                key={genre} 
                label={genre}
                clickable
                onClick={() => setSelectedGenre(genre)}
                sx={{ 
                  bgcolor: selectedGenre === genre ? '#3b82f6' : '#1f2937',
                  color: 'white', fontWeight: 600,
                  '&:hover': { bgcolor: selectedGenre === genre ? '#2563eb' : '#374151' }
                }}
              />
            ))}
          </Box>
        </Box>

        {/* ERREUR */}
        {error && !loading && (
          <Paper sx={{ p: 4, bgcolor: 'rgba(211, 47, 47, 0.1)', border: '1px solid #d32f2f', textAlign: 'center', borderRadius: 2, mb: 4 }}>
            <Typography sx={{ color: '#ef4444', fontWeight: 600 }}>❌ {error}</Typography>
          </Paper>
        )}

        {/* RECOMMANDATIONS DU GENRE */}
        {!loading && !error && selectedGenre !== 'Tous' && recommendedGames.length > 0 && (
          <Box sx={{ mb: 6, p: 3, bgcolor: 'rgba(59, 130, 246, 0.1)', borderRadius: 4, border: '1px solid #3b82f6' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#60a5fa' }}>
              💡 Incontournables du genre {selectedGenre} ({games.length} jeux trouvés) :
            </Typography>
            <Grid container spacing={3}>
              {recommendedGames.map((game) => {
                const releaseDateStr = getFormattedDate(game);
                return (
                  <Grid xs={12} sm={4} key={`rec-${game.id}`}>
                    <Card sx={{ bgcolor: '#111827', border: '1px solid #374151', borderRadius: 2, height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                      <CardActionArea 
                        component={Link} 
                        href={`/games/${game.id}`}
                        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
                      >
                        <CardMedia 
                          component="img" 
                          height="130" 
                          image={game.image_url} 
                          alt={game.title} 
                          sx={{ objectFit: 'cover' }}
                        />
                        <CardContent sx={{ p: 2, flexGrow: 1 }}>
                          <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 700, lineHeight: 1.2 }}>
                            {game.title}
                          </Typography>
                          
                          {/* DATE STYLE FUTURISTE - TAILLE LÉGÈREMENT PLUS GRANDE (0.82rem) */}
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              display: 'block', 
                              mt: 1, 
                              fontFamily: 'monospace', 
                              fontSize: '0.82rem',
                              letterSpacing: '0.8px',
                              fontWeight: 700,
                              color: releaseDateStr ? '#38bdf8' : '#6b7280'
                            }}
                          >
                            {releaseDateStr ? `Sortie le ${releaseDateStr}` : 'Date inconnue'}
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}

        {/* RÉSULTATS PRINCIPAUX */}
        {!error && (
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
            {selectedGenre === 'Tous' ? 'Tous les jeux populaires' : `Tous les jeux de ${selectedGenre}`}
          </Typography>
        )}

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: 4
        }}>
          {loading ? (
            Array.from(new Array(8)).map((_, index) => (
              <Card key={index} sx={{ bgcolor: '#111827', border: '1px solid #1f2937', borderRadius: 4 }}>
                <Skeleton variant="rectangular" height={220} sx={{ bgcolor: '#1f2937' }} />
                <CardContent>
                  <Skeleton variant="text" width="30%" sx={{ bgcolor: '#1f2937', mb: 1 }} />
                  <Skeleton variant="text" width="85%" sx={{ bgcolor: '#1f2937' }} />
                  <Skeleton variant="text" width="50%" sx={{ bgcolor: '#1f2937', mt: 1 }} />
                </CardContent>
              </Card>
            ))
          ) : filteredGames.length > 0 ? (
            (selectedGenre === 'Tous' ? filteredGames : otherGames).map((game) => {
              const releaseDateStr = getFormattedDate(game);
              return (
                <Card key={`main-${game.id}`} sx={{ 
                  bgcolor: '#111827', border: '1px solid #1f2937', borderRadius: 4, height: '100%',
                  display: 'flex', flexDirection: 'column', transition: 'all 0.3s ease',
                  '&:hover': { borderColor: '#3b82f6', transform: 'translateY(-4px)' }
                }}>
                  <CardActionArea 
                    component={Link} 
                    href={`/games/${game.id}`}
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
                  >
                    <CardMedia 
                      component="img" 
                      height="220" 
                      image={game.image_url} 
                      alt={game.title} 
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase' }}>
                        {game.genre}
                      </Typography>
                      <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, mt: 0.5, lineHeight: 1.2 }}>
                        {game.title}
                      </Typography>

                      {/* DATE STYLE FUTURISTE - TAILLE LÉGÈREMENT PLUS GRANDE (0.85rem) */}
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          display: 'block', 
                          mt: 1.5, 
                          fontFamily: 'monospace', 
                          fontSize: '0.85rem',
                          letterSpacing: '0.8px',
                          fontWeight: 700,
                          color: releaseDateStr ? '#38bdf8' : '#6b7280'
                        }}
                      >
                        {releaseDateStr ? `Sortie le ${releaseDateStr}` : 'Date inconnue'}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              );
            })
          ) : !error ? (
            <Typography sx={{ color: '#6b7280', gridColumn: '1 / -1' }}>
              Aucun jeu trouvé pour cette recherche.
            </Typography>
          ) : null}
        </Box>

      </Container>
    </Box>
  );
}