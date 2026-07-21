'use client';

import React, { useState } from 'react';
import { Box, Container, Typography, Button, IconButton, useTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/PersonOutlined';
import CloseIcon from '@mui/icons-material/Close';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import Link from 'next/link'; 

import GameSearchBar from './GameSearchBar';
import { useColorMode } from '@/theme/ThemeContextProvider';
import { useAuth } from '@/components/AuthContext'; 

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // On récupère le thème global et la fonction pour le changer
  const theme = useTheme();
  const { toggleColorMode } = useColorMode();
  const isDarkMode = theme.palette.mode === 'dark';

  // 2. On récupère l'état et la fonction de déconnexion
  const { isAuthenticated, logout } = useAuth(); 

  // On garde ces listes car le menu mobile (burger) s'en sert toujours
  const menuItems = ['ACTU GAMING', 'JEUX', 'BONS PLANS', 'VIDÉOS', 'FORUMS'];

  // --- MODIFICATION ICI : On transforme le tableau de chaînes en tableau d'objets ---
  // Chaque objet a un 'name' (pour l'affichage) et un 'slug' (pour l'URL)
  // Assure-toi que les slugs correspondent à ce que ton backend attend (ex: IDs RAWG ou tes propres slugs BDD)
  const platforms = [
    { name: 'PC', slug: 'pc' },
    { name: 'PS5', slug: 'ps5' },
    { name: 'Xbox Series', slug: 'xbox-series-x' }, // Exemple de slug RAWG
    { name: 'Switch', slug: 'nintendo-switch' },
    { name: 'PS4', slug: 'ps4' },
    { name: 'One', slug: 'xbox-one' },
    { name: 'Android', slug: 'android' },
    { name: 'iOS', slug: 'ios' },
  ];

  return (
    <Box component="header" sx={{ width: '100%', bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', position: 'sticky', top: 0, zIndex: 1100, transition: 'all 0.3s ease' }}>
      
      <Container maxWidth="xl" sx={{ height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={() => setIsMenuOpen(true)} sx={{ color: 'text.primary' }} edge="start">
            <MenuIcon fontSize="medium" />
          </IconButton>

          <Typography 
            component={Link} 
            href="/" 
            variant="h5" 
            sx={{ 
              fontWeight: 900, 
              color: 'text.primary', 
              textDecoration: 'none', 
              letterSpacing: -1, 
              ml: 1,
              '&:hover': { opacity: 0.8 } 
            }}
          >
            GAME<span style={{ color: theme.palette.primary.main }}>ACTUS</span>
          </Typography>
        </Box>

        {/* L'espaceur invisible qui repousse la droite */}
        <Box sx={{ flexGrow: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          
          <IconButton onClick={toggleColorMode} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
            {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>

          <Box sx={{ display: { xs: 'none', sm: 'block' }, width: '250px' }}>
            <GameSearchBar />
          </Box>
          
          {/*  3. Rendu conditionnel du bouton Connexion / Déconnexion */}
          {isAuthenticated ? (
            <Button 
              onClick={logout} 
              startIcon={<PersonIcon />} 
              sx={{ 
                color: 'white', 
                fontWeight: 600, 
                textTransform: 'none', 
                bgcolor: '#d32f2f', // Rouge pour bien marquer l'action de déconnexion
                px: 2, 
                borderRadius: 2, 
                '&:hover': { bgcolor: '#b71c1c' } 
              }}
            >
              Déconnexion
            </Button>
          ) : (
            <Button 
              component={Link} 
              href="/login" 
              startIcon={<PersonIcon />} 
              sx={{ 
                color: 'white', 
                fontWeight: 600, 
                textTransform: 'none', 
                bgcolor: 'primary.main', 
                px: 2, 
                borderRadius: 2, 
                '&:hover': { bgcolor: '#0059b3' } 
              }}
            >
              Connexion
            </Button>
          )}

        </Box>
      </Container>

      {/* SOUS BARRE PLATEFORMES */}
      <Box sx={{ bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', py: 1, transition: 'all 0.3s ease' }}>
        <Container maxWidth="xl" sx={{ display: 'flex', gap: 2.5, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
          {/* --- MODIFICATION ICI : La boucle 'map' utilise maintenant les objets 'plat' --- */}
          {platforms.map((plat) => (
            <Typography 
              key={plat.slug} // Utilisez le slug comme clé unique
              component={Link} 
              // --- MODIFICATION ICI : Le href est maintenant dynamique ---
              // Option A (Query Parameter - plus facile à gérer avec ta structure actuelle) :
              href={`/news?platform=${plat.slug}`} 
              
              // Option B (Dynamic Route - si tu as un dossier app/platform/[slug]/page.tsx) :
              // href={`/platform/${plat.slug}`}

              sx={{ 
                color: 'text.secondary', 
                fontSize: '0.8rem', 
                fontWeight: 700, 
                textDecoration: 'none', 
                cursor: 'pointer', 
                '&:hover': { color: 'primary.main' }, 
                whiteSpace: 'nowrap' 
              }}
            >
              {plat.name} {/* Affichez le nom convivial */}
            </Typography>
          ))}
        </Container>
      </Box>

      {/* MENU BURGER (Inchangé pour l'instant, mais tu devrais appliquer la même logique si tu y affiches des plateformes) */}
      {isMenuOpen && (
        <Box onClick={() => setIsMenuOpen(false)} sx={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', bgcolor: 'rgba(0,0,0,0.5)', zIndex: 1200, display: 'flex' }}>
          <Box onClick={(e) => e.stopPropagation()} sx={{ width: 280, bgcolor: 'background.paper', height: '100%', borderRight: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column' }}>
            
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h6" sx={{ fontWeight: 900, color: 'primary.main' }}>NAVIGUER</Typography>
              <IconButton onClick={() => setIsMenuOpen(false)} sx={{ color: 'text.primary' }}><CloseIcon /></IconButton>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', pt: 1 }}>
              {menuItems.map((text) => (
                <Box key={text} component={Link} href={text === 'ACCUEIL' ? '/' : text === 'JEUX' ? '/games' : '/'} onClick={() => setIsMenuOpen(false)} sx={{ color: 'text.primary', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem', p: 2, '&:hover': { bgcolor: 'background.default' } }}>
                  {text}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}