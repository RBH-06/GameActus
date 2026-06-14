'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Box, Container, Typography, Grid, Card, CardActionArea, 
  CardMedia, CardContent, Chip, CircularProgress, Alert 
} from '@mui/material';

interface RawgGame {
  id: number;
  name: string;
  background_image: string;
  released: string;
  rating: number;
}

// 1. LE SOUS-COMPOSANT QUI FAIT LA RECHERCHE
// 1. LE SOUS-COMPOSANT QUI FAIT LA RECHERCHE
function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q');

  const [results, setResults] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:5000/api/games/search?q=${query}`);
        if (!response.ok) throw new Error("Erreur de recherche");
        const data = await response.json();
        setResults(data);
      } catch (err: any) {
        setError("Impossible de charger les résultats.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <Container maxWidth="lg">
      {/* Correction : On met le fontWeight et mb dans sx */}
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 4 }}>
        Résultats pour : &quot;{query}&quot;
      </Typography>

      {/* Correction : On met le display, justifyContent et my dans sx */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}>
          <CircularProgress />
        </Box>
      )}
      
      {error && <Alert severity="error">{error}</Alert>}

      {!loading && !error && results.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>Aucun jeu trouvé pour cette recherche.</Typography>
      )}

      <Grid container spacing={3}>
        {results.map((game) => (
          <Grid item xs={12} sm={6} md={4} key={game.id}>
            <Link href={`/games/${game.id}`} style={{ textDecoration: 'none' }}>
              <Card sx={{ height: '100%', borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
                <CardActionArea>
                  <CardMedia
                    component="img"
                    height="200"
                    image={game.background_image || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000&auto=format&fit=crop"}
                    alt={game.name}
                  />
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }} noWrap>{game.name}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Sortie : {game.released ? new Date(game.released).toLocaleDateString('fr-FR') : "Inconnue"}
                    </Typography>
                    <Chip label={`⭐ ${game.rating || 'N/A'}`} size="small" sx={{ mt: 1, bgcolor: 'success.dark', color: 'white' }} />
                  </CardContent>
                </CardActionArea>
              </Card>
            </Link>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

// 2. LA PAGE PRINCIPALE QUI ENVELOPPE LE TOUT DANS UN <Suspense>
export default function SearchResultsPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 4, pb: 8 }}>
      <Suspense fallback={<Box display="flex" justifyContent="center" mt={10}><CircularProgress /></Box>}>
        <SearchContent />
      </Suspense>
    </Box>
  );
}