'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  Box, Container, Typography, Card, CardMedia, CardActionArea, CardContent,
  Button, Chip, Divider, Paper, CircularProgress, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Rating,
  IconButton // --- MODIFICATION ICI : Import de IconButton
} from '@mui/material';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EditIcon from '@mui/icons-material/Edit';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StorefrontIcon from '@mui/icons-material/Storefront';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close'; // --- MODIFICATION ICI : Import de CloseIcon
import { useTheme } from '@mui/material/styles';

// --- MODIFICATION ICI : Définition de l'interface pour une bande-annonce
interface GameTrailer {
  id: number;
  name: string;
  preview: string; // URL de l'image de preview
  data: {
    '480': string; // URL vidéo 480p
    max: string;   // URL vidéo max qualité
  };
}

interface GameDetails {
  id: number;
  name: string;
  description_raw: string;
  background_image: string;
  metacritic: number;
  released: string;
  platforms: { platform: { name: string } }[];
  stores: { store: { name: string, domain: string } }[];
  trailers?: GameTrailer[]; // --- MODIFICATION ICI : Ajout du champ trailers (optionnel)
}

interface UserReview {
  id: number;
  rating: number;
  comment: string;
  date: string;
  username: string;
}

function CornerFrame({ color = '#38bdf8', size = 24, thickness = 3 }: { color?: string; size?: number; thickness?: number }) {
  const base = { position: 'absolute' as const, width: size, height: size, pointerEvents: 'none' as const, zIndex: 2 };
  return (
    <>
      <Box sx={{ ...base, top: 15, left: 15, borderTop: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` }} />
      <Box sx={{ ...base, top: 15, right: 15, borderTop: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` }} />
      <Box sx={{ ...base, bottom: 15, left: 15, borderBottom: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` }} />
      <Box sx={{ ...base, bottom: 15, right: 15, borderBottom: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` }} />
    </>
  );
}

function ScoreRing({ value, label, color, fallback = '--', pulse = false }: { value: number | string; label: string; color: string; fallback?: string; pulse?: boolean; }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const numeric = typeof value === 'number' ? value : 0;
  const pct = typeof value === 'number' ? Math.min(100, (numeric / 100) * 100) : 0;

  return (
    <Box textAlign="center">
      <Typography variant="overline" sx={{ color: isDark ? 'rgba(148,163,184,0.9)' : '#475569', letterSpacing: 2, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700 }}>
        {label}
      </Typography>
      <Box
        sx={{
          width: 90, height: 90, borderRadius: '50%', mx: 'auto', mt: 1,
          background: typeof value === 'number'
            ? `conic-gradient(${color} ${pct * 3.6}deg, ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'} ${pct * 3.6}deg)`
            : `conic-gradient(${isDark ? 'rgba(56,189,248,0.4)' : 'rgba(2,132,199,0.4)'} 0deg 360deg)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: isDark ? `0 0 20px ${color}44, inset 0 0 15px rgba(0,0,0,0.6)` : `0 4px 12px rgba(0,0,0,0.05)`,
          animation: pulse ? 'pulseGlow 2.4s ease-in-out infinite' : 'none',
        }}
      >
        <Box
          sx={{
            width: 74, height: 74, borderRadius: '50%', bgcolor: isDark ? '#0a0e17' : '#ffffff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${isDark ? 'rgba(148,163,184,0.15)' : 'rgba(15,23,42,0.1)'}`,
          }}
        >
          <Typography variant="h5" fontWeight={800} sx={{ color: typeof value === 'number' ? color : (isDark ? 'rgba(148,163,184,0.9)' : '#475569'), fontFamily: "'Orbitron', sans-serif" }}>
            {typeof value === 'number' ? value : fallback}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function GameDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { isAuthenticated, user } = useAuth();

  const C = {
    bgMain: isDark ? '#0a0e17' : '#f1f5f9',
    bgPanel: isDark ? 'rgba(18,26,43,0.4)' : '#ffffff',
    bgTerminal: isDark ? 'rgba(10,14,23,0.7)' : '#ffffff',
    bgStoreRow: isDark ? 'linear-gradient(90deg, rgba(18,26,43,0.8) 0%, rgba(10,14,23,0.9) 100%)' : 'linear-gradient(90deg, #f8fafc 0%, #f1f5f9 100%)',
    primary: isDark ? '#38bdf8' : '#0284c7',
    primaryDim: isDark ? 'rgba(56,189,248,0.1)' : 'rgba(2,132,199,0.08)',
    textMain: isDark ? '#fff' : '#0f172a',
    textDescription: isDark ? '#f8fafc' : '#1e293b',
    textDim: isDark ? 'rgba(148,163,184,0.8)' : '#475569',
    border: isDark ? 'rgba(148,163,184,0.15)' : 'rgba(15,23,42,0.1)',
    borderCyan: isDark ? 'rgba(56,189,248,0.2)' : 'rgba(2,132,199,0.2)',
    bannerGradient: isDark ? 'linear-gradient(to bottom, rgba(10,14,23,0.3), rgba(10,14,23,1))' : 'linear-gradient(to bottom, rgba(241,245,249,0.3), rgba(241,245,249,1))',
    btnText: isDark ? '#0a0e17' : '#ffffff'
  };

  const [game, setGame] = useState<GameDetails | null>(null);
  const [anticipatedGames, setAnticipatedGames] = useState<GameDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rating, setRating] = useState<number | null>(0);
  const [reviewText, setReviewText] = useState('');

  // --- MODIFICATION ICI : Nouveaux états pour la modale vidéo
  const [isTrailerModalOpen, setIsTrailerModalOpen] = useState(false);
  const [selectedTrailerUrl, setSelectedTrailerUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchGameDetails = async () => {
      try {
        // Récupération des détails de base
        const res = await fetch(`http://localhost:5000/api/games/${id}`);
        if (!res.ok) throw new Error("Erreur de chargement du jeu");
        const data = await res.json();

        // --- MODIFICATION ICI : Tentative de récupération des bandes-annonces
        // J'assume que ton backend a une route /api/games/:id/movies qui redirige vers RAWG
        try {
          const trailersRes = await fetch(`http://localhost:5000/api/games/${id}/movies`);
          if (trailersRes.ok) {
            const trailersData = await trailersRes.json();
            // RAWG renvoie les vidéos dans une propriété 'results'
            data.trailers = trailersData.results || trailersData || [];
          }
        } catch (trailerError) {
          console.error("Impossible de charger les bandes-annonces :", trailerError);
          // On ne bloque pas le chargement du jeu si les trailers échouent
          data.trailers = [];
        }

        let translatedDesc = data.description_raw;
        if (data.description_raw) {
          try {
            const textToTranslate = data.description_raw.substring(0, 450);
            const translationRes = await fetch(
              `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate)}&langpair=en|fr`
            );
            if (translationRes.ok) {
              const translationData = await translationRes.json();
              if (translationData.responseData?.translatedText) {
                translatedDesc = translationData.responseData.translatedText;
                if (data.description_raw.length > 450) {
                  translatedDesc += "...";
                }
              }
            }
          } catch (transError) {
            console.error("Échec de la traduction automatique :", transError);
          }
        }

        setGame({
          ...data,
          description_raw: translatedDesc
        });

        const resList = await fetch('http://localhost:5000/api/games');
        if (resList.ok) {
          const dataList = await resList.json();
          const arr = dataList.results || dataList.data || dataList;
          if (Array.isArray(arr)) setAnticipatedGames(arr.slice(0, 4));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/games/${id}/reviews`);
        if (res.ok) {
          const data = await res.json();
          const formattedReviews = data.map((r: any) => ({
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.created_at).toLocaleDateString('fr-FR'),
            username: r.username || 'Joueur'
          }));
          setReviews(formattedReviews);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des avis :", error);
      }
    };

    fetchGameDetails();
    fetchReviews();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={2} sx={{ minHeight: '100vh', bgcolor: C.bgMain }}>
        <CircularProgress sx={{ color: C.primary }} />
        <Typography sx={{ color: C.textDim, letterSpacing: 3, fontFamily: "'Rajdhani', sans-serif" }}>CHARGEMENT DES DONNÉES...</Typography>
      </Box>
    );
  }

  if (!game) return null;

  const metaColor = game.metacritic > 75 ? '#2e7d32' : game.metacritic > 50 ? '#ed6c02' : '#d32f2f';

  const avgPlayerScore = reviews.length > 0
    ? Math.round((reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length) * 20)
    : "?";

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: C.bgMain, pb: 10, position: 'relative', overflow: 'hidden', transition: 'background-color 0.3s' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800;900&family=Rajdhani:wght@400;500;600;700&display=swap');
        @keyframes scanline { 0% { transform: translateY(-100%); opacity: 0; } 10%, 90% { opacity: 1; } 100% { transform: translateY(100%); opacity: 0; } }
        @keyframes pulseGlow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
      `}</style>

      <Box sx={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: isDark ? `linear-gradient(rgba(56,189,248,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.05) 1px, transparent 1px)` : `linear-gradient(rgba(2,132,199,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(2,132,199,0.03) 1px, transparent 1px)`, backgroundSize: '48px 48px', maskImage: 'radial-gradient(ellipse at top, rgba(0,0,0,0.6), transparent 70%)' }} />

      <Box sx={{ height: 280, width: '100%', position: 'relative', backgroundImage: `${C.bannerGradient}, url(${game.background_image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <Box sx={{ position: 'absolute', inset: 0, background: isDark ? 'linear-gradient(120deg, rgba(56,189,248,0.1), transparent 50%, rgba(211,47,47,0.1))' : 'linear-gradient(120deg, rgba(2,132,199,0.04), transparent 50%, rgba(211,47,47,0.04))', mixBlendMode: 'screen' }} />
        <Box sx={{ position: 'absolute', left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, transparent, ${C.primary}, transparent)`, boxShadow: `0 0 15px ${C.primary}`, animation: 'scanline 5s linear infinite' }} />
      </Box>

      <Container maxWidth="xl" sx={{ mt: -10, position: 'relative', zIndex: 1 }}>
        <Box mb={4}>
          <Typography variant="overline" sx={{ color: isDark ? 'rgba(56,189,248,0.8)' : 'rgba(2,132,199,0.9)', letterSpacing: 4, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700 }}>
            // FICHE DE JEU — ID #{game.id}
          </Typography>
          <Typography variant="h2" sx={{ fontWeight: 900, fontFamily: "'Orbitron', sans-serif", letterSpacing: 1, color: C.textMain, textShadow: isDark ? '0 0 30px rgba(56,189,248,0.3)' : 'none', wordBreak: 'break-word' }}>
            {game.name}
          </Typography>
          {game.released && (
            <Typography sx={{ color: C.textDim, fontFamily: "'Rajdhani', sans-serif", fontSize: '1.2rem', letterSpacing: 1, mt: 0.5 }}>
              Sortie le {game.released}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4, alignItems: 'flex-start' }}>

          <Box sx={{ width: { xs: '100%', lg: '65%' }, flexShrink: 0 }}>
            <Card sx={{ position: 'relative', borderRadius: 2, mb: 2, border: `1px solid ${C.borderCyan}`, boxShadow: isDark ? '0 0 40px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <CardMedia component="img" sx={{ aspectRatio: '16/9', objectFit: 'cover', filter: 'saturate(1.1) contrast(1.1)' }} image={game.background_image} alt={game.name} />
              <CornerFrame color={C.primary} size={30} thickness={4} />
              <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', background: `linear-gradient(to top, ${isDark ? 'rgba(10,14,23,0.9)' : 'rgba(255,255,255,0.9)'}, transparent)` }} />
            </Card>

            <Button
              variant="contained"
              fullWidth
              startIcon={<PlayArrowIcon sx={{ fontSize: 28 }} />}
              onClick={() => {
                // Crée une recherche YouTube propre avec le nom du jeu
                const searchQuery = encodeURIComponent(`${game.name} trailer officiel`);
                window.open(`https://www.youtube.com/results?search_query=${searchQuery}`, '_blank', 'noopener,noreferrer');
              }}
              sx={{
                py: 1.5, fontSize: '1.1rem', fontWeight: 800, fontFamily: "'Rajdhani', sans-serif", letterSpacing: 2, borderRadius: 2,
                background: 'linear-gradient(135deg, #d32f2f, #ff5c5c)', boxShadow: '0 0 20px rgba(211,47,47,0.4)',
                '&:hover': { background: 'linear-gradient(135deg, #ff5c5c, #d32f2f)', boxShadow: '0 0 30px rgba(211,47,47,0.7)' },
              }}
            >
              BANDE ANNONCE
            </Button>

            <Box mt={4} p={3} sx={{ bgcolor: C.bgPanel, borderRadius: 3, border: `1px solid ${C.border}`, transition: 'background-color 0.3s' }}>
              <Typography variant="h6" sx={{ color: C.primary, fontFamily: "'Orbitron', sans-serif", letterSpacing: 2, fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoOutlinedIcon /> DÉTAILS DU JEU
              </Typography>
              <Typography variant="body1" sx={{ color: C.textDescription, lineHeight: 1.8, mb: 4, fontFamily: "'Rajdhani', sans-serif", fontSize: '1.15rem', fontWeight: 500, letterSpacing: '0.5px' }}>
                {game.description_raw || "Aucune description disponible pour ce jeu."}
              </Typography>
              <Typography variant="subtitle2" sx={{ color: C.textDim, fontFamily: "'Rajdhani', sans-serif", letterSpacing: 3, fontWeight: 700, mb: 1.5 }}>
                // PLATEFORMES COMPATIBLES
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1.5}>
                {game.platforms?.map((p, index) => (
                  <Chip key={index} label={p.platform.name} sx={{ color: C.textMain, borderColor: C.borderCyan, bgcolor: C.primaryDim, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: '0.9rem', py: 2, px: 1 }} variant="outlined" />
                ))}
              </Box>
            </Box>
          </Box>

          <Box sx={{ width: { xs: '100%', lg: '35%' }, flexShrink: 0, position: 'sticky', top: 20 }}>
            <Paper sx={{ p: 0, borderRadius: 3, bgcolor: C.bgTerminal, border: `1px solid ${C.borderCyan}`, backdropFilter: 'blur(20px)', boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.6)' : '0 10px 30px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'background-color 0.3s' }}>
              <Box sx={{ background: C.primaryDim, p: 2, borderBottom: `1px solid ${C.borderCyan}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" fontWeight={800} fontFamily="'Orbitron', sans-serif" sx={{ color: C.primary, letterSpacing: 2 }}>TERMINAL D'ACQUISITION</Typography>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: C.primary, animation: 'pulseGlow 1.5s infinite' }} />
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: C.borderCyan }} />
                </Box>
              </Box>

              <Box p={3} flexGrow={1} display="flex" flexDirection="column">
                <Box display="flex" justifyContent="space-around" alignItems="center" mb={4}>
                  <ScoreRing value={game.metacritic} label="METACRITIC" color={metaColor} />
                  <ScoreRing value={avgPlayerScore} label="AVIS JOUEURS" color={C.primary} fallback="--" pulse={reviews.length === 0} />
                </Box>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<EditIcon />}
                  onClick={() => {
                    if (isAuthenticated) {
                      setIsReviewModalOpen(true);
                    } else {
                      router.push('/login');
                    }
                  }}
                  sx={{ mb: 4, borderColor: isDark ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.2)', color: C.textMain, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, letterSpacing: 1.5, py: 1.5, '&:hover': { borderColor: C.primary, color: C.primary, bgcolor: C.primaryDim } }}
                >
                  {isAuthenticated ? "SOUMETTRE UNE ÉVALUATION" : "CONNECTEZ-VOUS POUR ÉVALUER"}
                </Button>

                <Divider sx={{ mb: 4, borderColor: C.borderCyan, borderStyle: 'dashed' }} />

                <Typography variant="h6" fontWeight={800} fontFamily="'Orbitron', sans-serif" mb={3} display="flex" alignItems="center" sx={{ color: C.textMain, letterSpacing: 1 }}>
                  <ShoppingCartIcon sx={{ mr: 1.5, color: C.primary }} /> DISPONIBILITÉS
                </Typography>

                {game.stores?.length > 0 ? (
                  <Box display="flex" flexDirection="column" gap={2}>
                    {game.stores.map((s, index) => (
                      <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderRadius: 2, background: C.bgStoreRow, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.primary}`, transition: 'all 0.3s', '&:hover': { transform: 'translateX(-4px)', borderColor: isDark ? 'rgba(56,189,248,0.4)' : 'rgba(2,132,199,0.4)', borderLeft: `4px solid ${C.textMain}` } }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <StorefrontIcon sx={{ color: C.textDim, fontSize: 24 }} />
                          <Typography sx={{ color: C.textMain, fontFamily: "'Orbitron', sans-serif", fontWeight: 700, fontSize: '1rem' }}>{s.store.name}</Typography>
                        </Box>
                        <Button component="a" href={`https://${s.store.domain}`} target="_blank" rel="noopener noreferrer" variant="contained" sx={{ bgcolor: C.primary, color: C.btnText, fontFamily: "'Rajdhani', sans-serif", fontWeight: 800, px: 2, py: 0.5, minWidth: 'auto', '&:hover': { bgcolor: isDark ? '#fff' : C.textMain, color: isDark ? '#000' : C.bgMain } }}>
                          VOIR
                        </Button>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body1" sx={{ color: C.textDim, textAlign: 'center', py: 4, fontFamily: "'Rajdhani', sans-serif", fontStyle: 'italic' }}>Aucun revendeur trouvé.</Typography>
                )}
              </Box>
            </Paper>
          </Box>
        </Box>

        <Box mt={8} mb={4} sx={{ width: '100%' }}>
          <Typography variant="h4" fontWeight={800} fontFamily="'Orbitron', sans-serif" mb={4} sx={{ color: C.textMain, letterSpacing: 2 }}>
            <Box component="span" sx={{ color: C.primary, mr: 2 }}>//</Box> AVIS DES JOUEURS
          </Typography>

          {reviews.length > 0 ? (
            <Grid container spacing={3}>
              {reviews.map((r) => (
                <Grid item xs={12} md={6} key={r.id}>
                  <Paper sx={{ p: 3, bgcolor: C.bgPanel, border: `1px solid ${C.borderCyan}`, borderRadius: 2, height: '100%' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography sx={{ color: C.primary, fontWeight: 700, fontFamily: "'Orbitron', sans-serif" }}>{r.username}</Typography>
                      <Typography sx={{ color: C.textDim, fontSize: '0.85rem' }}>{r.date}</Typography>
                    </Box>
                    <Rating value={r.rating} readOnly size="small" sx={{ color: C.primary, mb: 2 }} />
                    <Typography sx={{ color: C.textDescription, fontFamily: "'Rajdhani', sans-serif", fontSize: '1.1rem' }}>
                      {r.comment || <span style={{ fontStyle: 'italic', opacity: 0.5 }}>Aucun texte renseigné.</span>}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper sx={{ p: 4, bgcolor: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 2, textAlign: 'center' }}>
              <Typography sx={{ color: C.textDim, fontFamily: "'Rajdhani', sans-serif", fontSize: '1.2rem' }}>Aucun avis pour le moment. Soyez le premier à évaluer ce jeu !</Typography>
            </Paper>
          )}
        </Box>

        {anticipatedGames.length > 0 && (
          <Box mt={10} mb={4}>
            <Typography variant="h4" fontWeight={800} fontFamily="'Orbitron', sans-serif" mb={4} textAlign="center" sx={{ color: C.textMain, letterSpacing: 2 }}>
              <Box component="span" sx={{ color: C.primary, mr: 2 }}>//</Box> JEUX ATTENDUS
            </Typography>
            <Grid container spacing={3}>
              {anticipatedGames.map((g) => (
                <Grid item xs={12} sm={6} md={3} key={g.id}>
                  <Card sx={{ bgcolor: C.bgPanel, borderRadius: 2, border: `1px solid ${C.border}`, overflow: 'hidden', position: 'relative', transition: 'all 0.3s ease', '&:hover': { borderColor: C.primary, boxShadow: isDark ? '0 0 25px rgba(56,189,248,0.2)' : '0 10px 20px rgba(0,0,0,0.05)', transform: 'translateY(-8px)' } }}>
                    <CornerFrame color={isDark ? 'rgba(56,189,248,0.5)' : 'rgba(2,132,199,0.4)'} size={15} thickness={2} />
                    <CardActionArea component={Link} href={`/games/${g.id}`}>
                      <Box sx={{ position: 'relative', height: 180 }}>
                        <CardMedia component="img" height="180" image={g.background_image || 'https://via.placeholder.com/300x180?text=IMAGE+INDISPONIBLE'} sx={{ filter: 'saturate(0.8)', transition: 'filter 0.4s', '.MuiCardActionArea-root:hover &': { filter: 'saturate(1.2)' } }} />
                        <Box sx={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${isDark ? 'rgba(10,14,23,1)' : 'rgba(255,255,255,1)'} 5%, transparent 70%)` }} />
                      </Box>
                      <CardContent sx={{ p: 2.5, position: 'relative', zIndex: 1, mt: -4 }}>
                        <Typography noWrap variant="h6" sx={{ fontFamily: "'Orbitron', sans-serif", fontWeight: 700, color: C.textMain, fontSize: '1.05rem', mb: 0.5 }}>{g.name}</Typography>
                        <Typography sx={{ fontFamily: "'Rajdhani', sans-serif", color: C.primary, fontWeight: 700, fontSize: '0.9rem', letterSpacing: 1 }}>{g.released || 'DATE INCONNUE'}</Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>

      {/* --- MODIFICATION ICI : Nouvelle Modale de Bande-Annonce (Vidéo) */}
      <Dialog
        open={isTrailerModalOpen}
        onClose={() => {
          setIsTrailerModalOpen(false);
          // Très important : arrêter la vidéo quand on ferme la modale
          setSelectedTrailerUrl(null);
        }}
        maxWidth="md" // Plus large pour la vidéo
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: C.bgTerminal, // Fond plus sombre type terminal
            backgroundImage: 'none',
            border: `1px solid ${C.borderCyan}`,
            borderRadius: 3,
            boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.8)' : '0 10px 30px rgba(0,0,0,0.1)',
            overflow: 'hidden' // Pour arrondir les coins de la vidéo
          }
        }}
      >
        <DialogTitle sx={{ p: 2, color: C.textMain, fontFamily: "'Orbitron', sans-serif", fontWeight: 700, borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <PlayArrowIcon sx={{ color: C.primary }} />
            BANDE ANNONCE
          </Box>
          <IconButton onClick={() => setIsTrailerModalOpen(false)} sx={{ color: C.textDim, '&:hover': { color: C.primary } }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0, bgcolor: '#000' }}> {/* Fond noir pur pour le lecteur */}
          {selectedTrailerUrl ? (
            // Utilisation d'un lecteur vidéo HTML5 standard
            <Box sx={{ position: 'relative', pt: '56.25%', /* Ratio 16:9 */ bgcolor: '#000' }}>
              <video
                src={selectedTrailerUrl}
                controls
                autoPlay // Lance la vidéo dès l'ouverture
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                }}
              />
            </Box>
          ) : (
            <Box display="flex" alignItems="center" justifyContent="center" height="300px">
              <CircularProgress sx={{ color: C.primary }} />
            </Box>
          )}

          {/* S'il y a plusieurs trailers, afficher des vignettes en dessous */}
          {game.trailers && game.trailers.length > 1 && (
            <Box p={2} sx={{ bgcolor: C.bgPanel, borderTop: `1px solid ${C.border}` }}>
              <Typography variant="subtitle2" sx={{ color: C.primary, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, mb: 1.5, letterSpacing: 1 }}>
                AUTRES VIDÉOS ({game.trailers.length})
              </Typography>
              <Grid container spacing={2}>
                {game.trailers.map((trailer) => (
                  <Grid item xs={6} sm={4} md={3} key={trailer.id}>
                    <CardActionArea
                      onClick={() => setSelectedTrailerUrl(trailer.data.max)}
                      sx={{
                        borderRadius: 1,
                        overflow: 'hidden',
                        border: selectedTrailerUrl === trailer.data.max ? `2px solid ${C.primary}` : `1px solid ${C.border}`,
                        boxShadow: selectedTrailerUrl === trailer.data.max ? `0 0 10px ${C.primary}` : 'none'
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="100"
                        image={trailer.preview}
                        alt={trailer.name}
                        sx={{
                          filter: selectedTrailerUrl === trailer.data.max ? 'saturate(1)' : 'saturate(0.5)',
                          transition: 'filter 0.3s'
                        }}
                      />
                    </CardActionArea>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {/* Cas où RAWG ne renvoie rien */}
          {!game.trailers || game.trailers.length === 0 ? (
            <Typography variant="body1" sx={{ color: C.textDim, textAlign: 'center', py: 4, fontFamily: "'Rajdhani', sans-serif", fontStyle: 'italic' }}>
              Aucune bande annonce disponible pour ce jeu sur RAWG.
            </Typography>
          ) : null}

        </DialogContent>

        <DialogActions sx={{ p: 1.5, borderTop: `1px solid ${C.border}` }}>
          <Button onClick={() => setIsTrailerModalOpen(false)} sx={{ color: C.primary, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700 }}>
            FERMER LE LECTEUR
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modale d'évaluation (Inchangée) */}
      <Dialog
        open={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: C.bgPanel,
            backgroundImage: 'none',
            border: `1px solid ${C.borderCyan}`,
            borderRadius: 3,
            boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.8)' : '0 10px 30px rgba(0,0,0,0.1)'
          }
        }}
      >
        <DialogTitle sx={{ color: C.textMain, fontFamily: "'Orbitron', sans-serif", fontWeight: 700, borderBottom: `1px solid ${C.border}` }}>
          ÉVALUER : <span style={{ color: C.primary }}>{game.name}</span>
        </DialogTitle>

        <DialogContent sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <Typography sx={{ color: C.textDim, fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, letterSpacing: 1 }}>
              VOTRE NOTE
            </Typography>
            <Rating
              value={rating}
              onChange={(event, newValue) => setRating(newValue)}
              size="large"
              sx={{ color: C.primary, '& .MuiRating-iconEmpty': { color: C.textDim } }}
            />
          </Box>

          <TextField
            label="Votre avis (optionnel)"
            multiline
            rows={4}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            variant="outlined"
            fullWidth
            InputProps={{ sx: { color: C.textMain, fontFamily: "'Rajdhani', sans-serif", fontSize: '1.1rem' } }}
            InputLabelProps={{ sx: { color: C.textDim } }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: C.border },
                '&:hover fieldset': { borderColor: C.primaryDim },
                '&.Mui-focused fieldset': { borderColor: C.primary },
              }
            }}
          />
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0, borderTop: `1px solid ${C.border}`, mt: 2 }}>
          <Button onClick={() => setIsReviewModalOpen(false)} sx={{ color: C.textDim, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700 }}>
            ANNULER
          </Button>
          <Button
            variant="contained"
            disabled={!rating}
            onClick={async () => {
              console.log("Tentative d'envoi. Données :", { game, rating, reviewText });

              if (!game) {
                alert("Erreur : Les données du jeu ne sont pas chargées.");
                return;
              }

              if (!rating) {
                alert("Veuillez donner une note au jeu.");
                return;
              }

              const token = localStorage.getItem('token');
              if (!token) {
                alert("Vous devez être connecté pour laisser un avis (token manquant).");
                return;
              }

              try {
                const response = await fetch('http://localhost:5000/api/games/reviews', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({
                    game_id: game.id,
                    gameId: game.id,
                    rating: rating,
                    comment: reviewText
                  })
                });

                if (response.ok) {
                  const newReviewData = await response.json();

                  const newReview = {
                    id: newReviewData.id,
                    rating: newReviewData.rating,
                    comment: newReviewData.comment,
                    date: new Date(newReviewData.created_at || Date.now()).toLocaleDateString('fr-FR'),
                    username: newReviewData.username || 'Vous'
                  };

                  setReviews([newReview, ...reviews]);
                  setIsReviewModalOpen(false);
                  setRating(0);
                  setReviewText('');
                } else {
                  const errorData = await response.json();
                  console.error("Erreur backend:", errorData);
                  alert(`Erreur lors de la publication: ${errorData.message || response.statusText}`);
                }
              } catch (error) {
                console.error("Erreur réseau :", error);
                alert("Erreur réseau. Vérifie que ton backend tourne sur le port 5000.");
              }
            }}
            sx={{
              bgcolor: C.primary,
              color: C.btnText,
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 800,
              '&:hover': { bgcolor: isDark ? '#fff' : C.textMain },
              '&.Mui-disabled': { bgcolor: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.1)', color: isDark ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.4)' }
            }}
          >
            SOUMETTRE
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}