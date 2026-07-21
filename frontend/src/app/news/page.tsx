'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Box, Container, Typography, Grid, Card, CardMedia, CardContent,
  Chip, Divider, CircularProgress, Paper, useTheme
} from '@mui/material';
import Link from 'next/link';

// L'interface correspond exactement à ce que le backend envoie maintenant
interface NewsArticle {
  id: number;
  title: string;
  excerpt: string;
  image_url: string; 
  date: string; // La date arrive déjà formatée en français depuis le backend
  source: string;
  source_url: string;
}

// Composant principal qui gère l'affichage
function NewsContent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const searchParams = useSearchParams();
  const platformFilter = searchParams.get('platform'); 

  const [newsList, setNewsList] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`📡 Appel API backend pour les news de: ${platformFilter || 'TOUTES'}...`);
        
        // Construction de l'URL vers ton backend (port 5000)
        let apiUrl = 'http://localhost:5000/api/news';
        if (platformFilter) {
          apiUrl += `?platform=${platformFilter}`;
        }
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
          throw new Error(`Erreur réseau: ${response.status}`);
        }
        
        const data = await response.json();
        setNewsList(data);
        
      } catch (err: any) {
        console.error("❌ Erreur lors de la récupération des news :", err.message);
        setError("Impossible de charger les actualités. Vérifie que ton backend (port 5000) est bien allumé.");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [platformFilter]);

  const titlePlatform = platformFilter ? `ACTU ${platformFilter.toUpperCase()}` : 'ACTU GAMING';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 10, transition: 'all 0.3s ease' }}>
      
      {/* EN-TÊTE DE LA PAGE */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', py: 4, mb: 4 }}>
        <Container maxWidth="xl">
          <Typography variant="h3" sx={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: -1 }}>
            {titlePlatform.split(' ')[0]} <span style={{ color: theme.palette.primary.main }}>{titlePlatform.split(' ')[1] || ''}</span>
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl">
        
        {/* CHARGEMENT */}
        {loading && (
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={2} sx={{ py: 10 }}>
            <CircularProgress color="primary" />
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', letterSpacing: 2 }}>
              CHARGEMENT DES ACTUALITÉS...
            </Typography>
          </Box>
        )}

        {/* ERREUR (S'affiche si le backend est éteint ou inaccessible) */}
        {error && !loading && (
          <Paper sx={{ p: 4, bgcolor: isDark ? 'rgba(211, 47, 47, 0.1)' : '#fee2e2', border: `1px solid #d32f2f`, textAlign: 'center', borderRadius: 2 }}>
            <Typography sx={{ color: '#d32f2f', fontWeight: 600, mb: 1 }}>❌ {error}</Typography>
          </Paper>
        )}

        {/* GRILLE D'ACTUALITÉS */}
        {!loading && !error && newsList.length > 0 && (
          <Grid container spacing={3}>
            {newsList.map((news) => (
              <Grid item xs={12} sm={6} md={4} key={news.id}>
                <Card sx={{ 
                  height: '100%', display: 'flex', flexDirection: 'column', 
                  borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.paper',
                  overflow: 'hidden', position: 'relative', transition: 'all 0.3s ease',
                  '&:hover': { 
                    borderColor: 'primary.main', 
                    boxShadow: isDark ? '0 10px 30px rgba(88, 101, 242, 0.2)' : '0 10px 30px rgba(0,0,0,0.05)',
                    transform: 'translateY(-4px)'
                  } 
                }}>
                  <Box sx={{ position: 'relative', height: 200, overflow: 'hidden' }}>
                    <CardMedia 
                      component="img" 
                      image={news.image_url || 'https://via.placeholder.com/400x200?text=IMAGE+INDISPONIBLE'} 
                      alt={news.title}
                      sx={{ height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', '.MuiCard-root:hover &': { transform: 'scale(1.05)' } }}
                    />
                    <Chip 
                      label={news.source} 
                      size="small" 
                      component="a"
                      href={news.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ 
                        position: 'absolute', top: 10, left: 10, 
                        bgcolor: theme.palette.primary.main, color: 'white', 
                        fontWeight: 700, fontSize: '0.7rem', textTransform: 'none',
                        textDecoration: 'none', cursor: 'pointer',
                        '&:hover': { bgcolor: '#0059b3' } 
                      }} 
                    />
                  </Box>

                  <CardContent sx={{ flexGrow: 1, p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {/* Affichage direct de la date renvoyée par le backend */}
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                      {news.date}
                    </Typography>
                    
                    {/* --- MODIFICATION ICI : Ajout de minHeight pour aligner toutes les cartes --- */}
                    <Typography variant="h6" sx={{ 
                      fontWeight: 800, color: 'text.primary', fontSize: '1.1rem',
                      lineHeight: 1.3, mb: 1,
                      minHeight: '4.3rem', // Force l'espace pour 3 lignes de texte
                      display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis'
                    }}>
                      {news.title}
                    </Typography>
                    
                    {/* Pousse le lien tout en bas de manière uniforme */}
                    <Box sx={{ flexGrow: 1 }} />
                    <Divider sx={{ my: 1, borderColor: 'divider', borderStyle: 'dashed' }} />
                    
                    <Typography 
                      component={Link}
                      href={news.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="body2" 
                      sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none', alignSelf: 'flex-start', '&:hover': { textDecoration: 'underline' } }}
                    >
                      LIRE LA SUITE
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* AUCUNE ACTUALITÉ */}
        {!loading && !error && newsList.length === 0 && (
          <Paper sx={{ p: 4, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }}>Aucune actualité trouvée.</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1 }}>Il n'y a pas d'articles pour le moment.</Typography>
          </Paper>
        )}
      </Container>
    </Box>
  );
}

// Obligatoire dans Next.js quand on utilise useSearchParams()
export default function NewsPage() {
  return (
    <Suspense fallback={
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    }>
      <NewsContent />
    </Suspense>
  );
}