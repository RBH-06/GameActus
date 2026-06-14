'use client';

import React from 'react';
import { Box, Typography, Container, Link as MuiLink } from '@mui/material';

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: '#0b0f19', borderTop: '1px solid #1f2937', py: 6, mt: 'auto' }}>
      <Container maxWidth="lg">
        
        {/* Conteneur principal en Flexbox réactif (colonne sur mobile, ligne sur PC) */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' }, 
          justifyContent: 'space-between', 
          gap: 4,
          mb: 4
        }}>
          
          {/* Section Gauche : Infos */}
          <Box sx={{ maxWidth: { sm: '400px' } }}>
            <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 600, mb: 2 }}>
              GameActus
            </Typography>
            <Typography variant="body2" sx={{ color: '#6b7280', lineHeight: 1.6 }}>
              Toute l'actualité gaming, les fiches techniques et le comparateur de prix de vos jeux vidéo préférés en temps réel.
            </Typography>
          </Box>

          {/* Section Droite : Liens de Navigation */}
          <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
            <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 600, mb: 2 }}>
              Navigation
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <MuiLink href="/news" underline="hover" sx={{ color: '#9ca3af', '&:hover': { color: 'white' } }}>
                Actualités
              </MuiLink>
              <MuiLink href="/games" underline="hover" sx={{ color: '#9ca3af', '&:hover': { color: 'white' } }}>
                Catalogue des jeux
              </MuiLink>
            </Box>
          </Box>

        </Box>

        {/* Section Bas : Copyright */}
        <Box sx={{ borderTop: '1px solid #1f2937', pt: 4, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#374151' }}>
            © {new Date().getFullYear()} GameActus. Tous droits réservés.
          </Typography>
        </Box>

      </Container>
    </Box>
  );
}