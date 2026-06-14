'use client';

import React, { useState } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  InputAdornment, 
  IconButton, 
  CircularProgress,
  Link
} from '@mui/material';
import {
  MailOutlined as MailOutlineIcon,
  LockOutlined as LockOutlinedIcon,
  VisibilityOutlined as VisibilityOutlinedIcon,
  VisibilityOffOutlined as VisibilityOffOutlinedIcon,
  SportsEsports as SportsEsportsIcon
} from '@mui/icons-material';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Appel à ton API de connexion (Backend)
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Une erreur est survenue.');

      setSuccess('Connexion réussie ! Redirection...');
      
      // Ici, tu pourras stocker le token JWT (ex: localStorage.setItem('token', data.token))
      // Puis rediriger vers la page d'accueil ou le profil
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🎨 STYLES MIS À JOUR : On utilise les variables du thème
  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'background.default', // S'adapte au thème
      borderRadius: '12px',
      color: 'text.primary', // Noir ou Blanc selon le thème
      transition: 'all 0.2s ease-in-out',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' }, // Devient bleu au survol
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
      '&.Mui-focused': { backgroundColor: 'background.paper' }
    },
    '& .MuiInputLabel-root': { color: 'text.secondary' },
    '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      bgcolor: 'background.default', // 👈 FOND DYNAMIQUE
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      p: 2,
      transition: 'all 0.3s ease'
    }}>
      <Paper 
        elevation={0} 
        sx={{ 
          width: '100%', 
          maxWidth: 400, 
          bgcolor: 'background.paper', // 👈 CARTE DYNAMIQUE
          border: 1, 
          borderColor: 'divider', // 👈 BORDURE DYNAMIQUE
          borderRadius: 4, 
          p: 4,
          animation: 'fadeIn 0.4s ease-out'
        }}
      >
        {/* En-tête de l'application */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Box sx={{ 
            width: 56, 
            height: 56, 
            bgcolor: 'action.hover', // S'adapte discrètement
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            mb: 2,
            border: 1,
            borderColor: 'divider',
            transition: 'transform 0.3s',
            '&:hover': { transform: 'scale(1.1) rotate(-6deg)' }
          }}>
            <SportsEsportsIcon sx={{ color: 'primary.main', fontSize: 32 }} /> {/* 👈 BLEU GLOBAL */}
          </Box>
          <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 600 }}>
            Bon retour !
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Connectez-vous à votre espace GameActus
          </Typography>
        </Box>

        {/* Alertes de retour API */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2, animation: 'shake 0.4s ease-in-out' }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2, animation: 'fadeIn 0.4s ease-out' }}>
            {success}
          </Alert>
        )}

        {/* Formulaire de Connexion */}
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          
          {/* Email */}
          <Box sx={{ transition: 'transform 0.2s ease-out', transform: focusedField === 'email' ? 'scale(1.02)' : 'scale(1)' }}>
            <TextField
              required
              fullWidth
              type="email"
              placeholder="vous@exemple.com"
              label="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              sx={textFieldStyles}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlineIcon sx={{ color: focusedField === 'email' ? 'primary.main' : 'text.secondary', transition: 'color 0.2s' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Mot de passe */}
          <Box sx={{ transition: 'transform 0.2s ease-out', transform: focusedField === 'password' ? 'scale(1.02)' : 'scale(1)' }}>
            <TextField
              required
              fullWidth
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              sx={textFieldStyles}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: focusedField === 'password' ? 'primary.main' : 'text.secondary', transition: 'color 0.2s' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Bouton de validation */}
          <Button
            type="submit"
            fullWidth
            disabled={loading}
            variant="contained"
            sx={{
              mt: 1,
              py: 1.5,
              borderRadius: '12px',
              bgcolor: 'primary.main', // 👈 UTILISE LE BLEU GLOBAL
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 600,
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CircularProgress size={20} color="inherit" />
                Connexion en cours…
              </Box>
            ) : (
              "Se connecter"
            )}
          </Button>
        </Box>

        {/* Lien vers l'inscription */}
        <Typography variant="body2" align="center" sx={{ mt: 3, color: 'text.secondary' }}>
          Pas encore de compte ?{' '}
          <Link href="/register" underline="hover" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Créer un compte
          </Link>
        </Typography>

      </Paper>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
      `}</style>
    </Box>
  );
}