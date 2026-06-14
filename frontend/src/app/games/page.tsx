'use client';

import React, { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Skeleton } from '@mui/material'; // 👈 'Stack' a été retiré d'ici

export default function GamesPage() {
  // Vos futurs états pour l'API IGDB / CheapShark
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  return (
    <Box sx={{ bgcolor: '#030712', minHeight: '100vh', color: 'white', py: 6 }}>
      <Container maxWidth="lg">
        
        {/* EN-TÊTE */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            🎮 Catalogue des Jeux
          </Typography>
          <Typography variant="body2" sx={{ color: '#9ca3af' }}>
            Découvrez les fiches techniques complètes et comparez les prix en temps réel.
          </Typography>
        </Box>

        {/* GRILLE DES JEUX */}
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: 4
        }}>
          {loading ? (
            // Mode attente : On affiche 4 fausses fiches de jeu
            Array.from(new Array(4)).map((_, index) => (
              <Card key={index} sx={{ bgcolor: '#111827', border: '1px solid #1f2937', borderRadius: 4 }}>
                <Skeleton variant="rectangular" height={220} sx={{ bgcolor: '#1f2937' }} />
                <CardContent>
                  <Skeleton variant="text" width="30%" sx={{ bgcolor: '#1f2937', mb: 1 }} />
                  <Skeleton variant="text" width="85%" sx={{ bgcolor: '#1f2937', mb: 2 }} />
                  
                  {/* 👈 Le Stack a été remplacé par cette Box en Flexbox pure */}
                  <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Skeleton variant="text" width="40%" sx={{ bgcolor: '#1f2937' }} />
                    <Skeleton variant="circular" width={24} height={24} sx={{ bgcolor: '#1f2937' }} />
                  </Box>

                </CardContent>
              </Card>
            ))
          ) : games.length > 0 ? (
            // Votre futur code d'affichage des jeux
            null
          ) : (
            <Typography sx={{ color: '#6b7280', gridColumn: '1 / -1' }}>
              Aucun jeu trouvé.
            </Typography>
          )}
        </Box>

      </Container>
    </Box>
  );
}