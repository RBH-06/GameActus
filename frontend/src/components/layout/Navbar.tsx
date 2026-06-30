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
  const menuItems = ['ACCUEIL', 'JEUX', 'ACTU GAMING', 'BONS PLANS', 'VIDÉOS', 'FORUMS'];
  const platforms = ['PC', 'PS5', 'Xbox Series', 'Switch', 'PS4', 'One', 'Android', 'iOS'];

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
          {platforms.map((plat) => (
            <Typography key={plat} component={Link} href="/games" sx={{ color: 'text.secondary', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', cursor: 'pointer', '&:hover': { color: 'primary.main' }, whiteSpace: 'nowrap' }}>
              {plat}
            </Typography>
          ))}
        </Container>
      </Box>

      {/* MENU BURGER */}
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