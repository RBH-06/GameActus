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
  PersonOutlined as PersonOutlineIcon,
  MailOutlined as MailOutlineIcon,
  LockOutlined as LockOutlinedIcon,
  VisibilityOutlined as VisibilityOutlinedIcon,
  VisibilityOffOutlined as VisibilityOffOutlinedIcon,
  SportsEsports as SportsEsportsIcon
} from '@mui/icons-material';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async () => {
    console.log("🟢 [FRONTEND] 1. Clic détecté ! Préparation des données...");
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      console.log("⏳ [FRONTEND] 2. Lancement du fetch vers le Backend...");
      
      const response = await fetch('http://127.0.0.1:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      console.log("✅ [FRONTEND] 3. Réponse reçue ! Statut :", response.status);
      
      const data = await response.json();
      console.log("📦 [FRONTEND] 4. Données converties :", data);

      if (!response.ok) throw new Error(data.error || 'Une erreur est survenue.');

      setSuccess(data.message);
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (err: any) {
      console.error("❌ [FRONTEND] 5. Erreur attrapée par le catch :", err);
      setError(err.message);
    } finally {
      console.log("🏁 [FRONTEND] 6. Fin de l'opération, on enlève le mode chargement.");
      setLoading(false);
    }
  };

  // 🎨 STYLES MIS À JOUR : On utilise les variables du thème pour que ça bascule automatiquement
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
        {/* En-tête */}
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
            '&:hover': { transform: 'scale(1.1) rotate(6deg)' }
          }}>
            <SportsEsportsIcon sx={{ color: 'primary.main', fontSize: 32 }} /> {/* 👈 BLEU GLOBAL */}
          </Box>
          <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 600 }}>
            Créer un compte
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Rejoignez la communauté
          </Typography>
        </Box>

        {/* Alertes */}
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

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          
          {/* Pseudo */}
          <Box sx={{ transition: 'transform 0.2s ease-out', transform: focusedField === 'username' ? 'scale(1.02)' : 'scale(1)' }}>
            <TextField
              required
              fullWidth
              placeholder="VotreAlias"
              label="Pseudo"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onFocus={() => setFocusedField('username')}
              onBlur={() => setFocusedField(null)}
              sx={textFieldStyles}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon sx={{ color: focusedField === 'username' ? 'primary.main' : 'text.secondary', transition: 'color 0.2s' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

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

          {/* Bouton submit */}
          <Button
            onClick={handleSubmit}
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
                Inscription en cours…
              </Box>
            ) : (
              "S'inscrire"
            )}
          </Button>
        </Box>

        {/* Lien connexion */}
        <Typography variant="body2" align="center" sx={{ mt: 3, color: 'text.secondary' }}>
          Déjà un compte ?{' '}
          <Link href="/login" underline="hover" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Se connecter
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