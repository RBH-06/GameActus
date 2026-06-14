'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Box, Container, Typography, Grid, Card, CardMedia,
  Button, Paper, CircularProgress, CardContent, CardActionArea,
  Chip, Divider, Rating, TextField, useTheme
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StorefrontIcon from '@mui/icons-material/Storefront';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CodeIcon from '@mui/icons-material/Code';

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface GameDetails {
  id: number;
  name: string;
  description_raw: string;
  background_image: string;
  metacritic: number;
  released: string;
  platforms: { platform: { name: string } }[];
  stores: { store: { name: string; domain: string } }[];
  developers?: { name: string }[];
  genres?: { name: string }[];
}

// ─── DESIGN TOKENS (LIGHT & DARK) ─────────────────────────────────────────────
const darkTokens = {
  bgMain: '#070c18',
  bgPanel: '#0d1526',
  bgCard: '#111d33',
  bgHover: '#16253f',
  primary: '#3b82f6',
  primaryDim: 'rgba(59,130,246,0.12)',
  accent: '#22d3ee',
  accentDim: 'rgba(34,211,238,0.1)',
  textMain: '#f0f4ff',
  textMuted: '#8899bb',
  textDim: '#4a6080',
  border: '#1a2740',
  borderMid: '#243554',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  overlayBase: '7, 12, 24', // RGB pour les dégradés de l'image de fond
  heroBtnBg: 'rgba(240,244,255,0.12)',
  heroBtnText: '#fff',
};

const lightTokens = {
  bgMain: '#f8fafc',
  bgPanel: '#ffffff',
  bgCard: '#f1f5f9',
  bgHover: '#e2e8f0',
  primary: '#2563eb',
  primaryDim: 'rgba(37,99,235,0.12)',
  accent: '#0891b2',
  accentDim: 'rgba(8,145,178,0.1)',
  textMain: '#0f172a',
  textMuted: '#475569',
  textDim: '#64748b',
  border: '#e2e8f0',
  borderMid: '#cbd5e1',
  success: '#059669',
  warning: '#d97706',
  danger: '#dc2626',
  overlayBase: '248, 250, 252', // RGB clair pour que le dégradé se fonde au blanc
  heroBtnBg: 'rgba(15,23,42,0.6)',
  heroBtnText: '#fff',
};

// ─── FONCTION DE TRADUCTION ───────────────────────────────────────────────────
const translateToFrench = async (text: string) => {
  if (!text) return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fr&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    return data[0].map((item: any) => item[0]).join('');
  } catch (error) {
    console.error('Erreur lors de la traduction:', error);
    return text; // Fallback à la version originale en cas d'erreur
  }
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function GameDetailsPage() {
  const { id } = useParams();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const C = isDark ? darkTokens : lightTokens;

  const [game, setGame] = useState<GameDetails | null>(null);
  const [anticipatedGames, setAnticipatedGames] = useState<GameDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resGame = await fetch(`http://localhost:5000/api/games/${id}`);
        if (!resGame.ok) throw new Error('Erreur lors de la récupération du jeu');
        const dataGame = await resGame.json();

        // Traduction de la description
        if (dataGame.description_raw) {
          dataGame.description_raw = await translateToFrench(dataGame.description_raw);
        }

        setGame(dataGame);

        const resList = await fetch('http://localhost:5000/api/games');
        if (resList.ok) {
          const dataList = await resList.json();
          const arr = dataList.results || dataList.data || dataList;
          if (Array.isArray(arr)) setAnticipatedGames(arr.slice(0, 4));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // ─── SECTION HEADER ───────────────────────────────────────────────────────────
  const SectionLabel = ({ label, color = C.primary }: { label: string; color?: string }) => (
    <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
      <Box sx={{ width: 3, height: 18, bgcolor: color, borderRadius: '2px', flexShrink: 0 }} />
      <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: C.textMuted }}>
        {label}
      </Typography>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: C.bgMain }}>
        <CircularProgress sx={{ color: C.primary }} size={40} thickness={3} />
      </Box>
    );
  }

  if (!game) return null;

  const metaColor =
    game.metacritic >= 75 ? C.success :
      game.metacritic >= 50 ? C.warning :
        game.metacritic ? C.danger : C.textDim;

  const metaLabel =
    game.metacritic >= 75 ? 'Très positif' :
      game.metacritic >= 50 ? 'Mitigé' :
        game.metacritic ? 'Négatif' : 'N/A';

  return (
    <Box sx={{ bgcolor: C.bgMain, color: C.textMain, minHeight: '100vh', pt: 5, pb: 12, transition: 'background-color 0.3s' }}>
      <Container maxWidth="xl">

        {/* ── TITRE ─────────────────────────────────────────────────────────── */}
        <Box mb={3}>
          <Box display="flex" gap={1} flexWrap="wrap" mb={1}>
            {game.genres?.slice(0, 3).map((g, i) => (
              <Typography key={i} component="span" sx={{ fontSize: '0.7rem', color: C.accent, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.12em' }}>
                {i > 0 && <Box component="span" sx={{ mx: 0.8, color: C.textDim }}>·</Box>}
                {g.name}
              </Typography>
            ))}
          </Box>
          <Typography variant="h2" sx={{ fontWeight: 900, textTransform: 'uppercase', color: C.textMain, letterSpacing: '-0.03em', lineHeight: 0.95, fontSize: { xs: '2rem', md: '3.2rem' } }}>
            {game.name}
          </Typography>
        </Box>

        {/* ── HERO IMAGE ────────────────────────────────────────────────────── */}
        <Box sx={{
          position: 'relative',
          height: { xs: 240, md: 460 },
          width: '100%',
          borderRadius: 3,
          overflow: 'hidden',
          mb: 3,
          border: '1px solid',
          borderColor: C.borderMid,
        }}>
          {/* Background photo */}
          <Box sx={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${game.background_image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }} />

          {/* Cinematic overlay */}
          <Box sx={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(${C.overlayBase},0.15) 0%, rgba(${C.overlayBase},0.0) 35%, rgba(${C.overlayBase},0.85) 100%)` }} />
          <Box sx={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(${C.overlayBase},0.5) 0%, transparent 45%)` }} />

          {/* Metacritic badge */}
          {!!game.metacritic && (
            <Box sx={{
              position: 'absolute', top: 20, right: 20,
              width: 62, height: 62, borderRadius: 2,
              bgcolor: metaColor,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${metaColor}`,
              boxShadow: `0 0 0 4px rgba(${C.overlayBase},0.6)`,
            }}>
              <Typography sx={{ fontWeight: 900, fontSize: '1.55rem', color: '#fff', lineHeight: 1 }}>{game.metacritic}</Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>META</Typography>
            </Box>
          )}

          {/* Bottom bar */}
          <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, px: 3, py: 2.5, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2 }}>
            <Box>
              <Typography sx={{ fontSize: '0.7rem', color: isDark ? 'rgba(240,244,255,0.55)' : C.textDim, mb: 0.4, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                Sortie le {game.released}
              </Typography>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: isDark ? 'rgba(240,244,255,0.8)' : C.textMain, lineHeight: 1.4 }}>
                {game.platforms?.slice(0, 5).map(p => p.platform.name).join('  ·  ')}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<PlayArrowIcon />}
              sx={{
                bgcolor: C.heroBtnBg,
                backdropFilter: 'blur(12px)',
                color: C.heroBtnText,
                fontWeight: 800,
                px: 3, py: 1.1,
                borderRadius: 2,
                border: '1px solid rgba(240,244,255,0.18)',
                boxShadow: 'none',
                whiteSpace: 'nowrap',
                '&:hover': { bgcolor: isDark ? 'rgba(240,244,255,0.2)' : 'rgba(15,23,42,0.8)', boxShadow: 'none' },
              }}
            >
              Bande Annonce
            </Button>
          </Box>
        </Box>

        {/* ════════════════════════════════════════════════════════════════════
            ── DISPOSITION EN COLONNES AJUSTÉES (3 - 3 - 6) ────────────────────
            ════════════════════════════════════════════════════════════════ */}
        <Grid container spacing={3} mb={4} alignItems="stretch">

          {/* ── 1. OÙ ACHETER ── */}
          <Grid item xs={12} md={3} sx={{ display: 'flex' }}>
            <Paper elevation={0} sx={{
              p: { xs: 2.5, md: 3 }, bgcolor: C.bgPanel, borderRadius: 3,
              border: '1px solid', borderColor: C.border, flex: 1, display: 'flex', flexDirection: 'column',
              transition: 'all 0.3s'
            }}>
              <SectionLabel label="Où acheter ?" color={C.primary} />

              <Box display="flex" flexDirection="column" gap={1.5} flex={1}>
                {game.stores?.map((s, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex', flexDirection: { xs: 'row', md: 'column', lg: 'row' },
                      alignItems: { xs: 'center', md: 'flex-start', lg: 'center' }, justifyContent: 'space-between',
                      gap: 1.5, p: 1.5, bgcolor: C.bgCard, borderRadius: 2, border: '1px solid', borderColor: C.border,
                      transition: 'all 0.18s',
                      '&:hover': { bgcolor: C.bgHover, borderColor: C.primary },
                    }}
                  >
                    <Box display="flex" alignItems="center" gap={1.5} minWidth={0}>
                      <Box sx={{
                        width: 38, height: 38, borderRadius: 1.5, flexShrink: 0, bgcolor: C.primaryDim,
                        border: '1px solid', borderColor: C.borderMid, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <StorefrontIcon sx={{ color: C.primary, fontSize: 18 }} />
                      </Box>
                      <Box minWidth={0}>
                        <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.85rem', color: C.textMain, lineHeight: 1.25 }}>
                          {s.store.name}
                        </Typography>
                        <Typography noWrap sx={{ fontSize: '0.65rem', color: C.textDim, fontWeight: 600 }}>
                          {s.store.domain}
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      component="a" href={`https://${s.store.domain}`} target="_blank" rel="noopener noreferrer"
                      variant="contained" disableElevation
                      sx={{
                        bgcolor: C.primary, color: '#fff', fontWeight: 800, px: 1.5, py: 0.5, fontSize: '0.7rem',
                        borderRadius: 1.5, minWidth: 'auto', width: { xs: 'auto', md: '100%', lg: 'auto' },
                        '&:hover': { bgcolor: isDark ? '#2563eb' : '#1d4ed8' }
                      }}
                    >
                      VOIR
                    </Button>
                  </Box>
                ))}
                {(!game.stores || game.stores.length === 0) && (
                  <Box sx={{ p: 3, textAlign: 'center', bgcolor: C.bgCard, borderRadius: 2, border: '1px dashed', borderColor: C.border }}>
                    <Typography sx={{ color: C.textDim, fontSize: '0.875rem' }}>Aucune offre disponible.</Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* ── 2. FICHE DU JEU ── */}
          <Grid item xs={12} md={3} sx={{ display: 'flex' }}>
            <Paper elevation={0} sx={{
              p: { xs: 2.5, md: 3 }, bgcolor: C.bgPanel, borderRadius: 3,
              border: '1px solid', borderColor: C.border, display: 'flex', flexDirection: 'column', flex: 1,
              transition: 'all 0.3s'
            }}>
              <SectionLabel label="Fiche du jeu" color={C.accent} />

              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 2, p: 2, mb: 3, bgcolor: C.bgCard,
                borderRadius: 2, border: '1px solid', borderColor: C.border,
              }}>
                <Box sx={{
                  width: 58, height: 58, borderRadius: 2, flexShrink: 0, bgcolor: metaColor,
                  boxShadow: `0 0 20px ${metaColor}40`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Typography sx={{ fontWeight: 900, fontSize: '1.5rem', color: '#fff', lineHeight: 1 }}>
                    {game.metacritic || '--'}
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.92rem', color: C.textMain, lineHeight: 1.2 }}>Metascore</Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: metaColor, fontWeight: 700 }}>{metaLabel}</Typography>
                </Box>
              </Box>

              <Box display="flex" flexDirection="column" gap={1.8} mb={2.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                  <Box display="flex" alignItems="center" gap={1.2}>
                    <CodeIcon sx={{ color: C.textDim, fontSize: 17 }} />
                    <Typography sx={{ fontSize: '0.72rem', color: C.textDim, textTransform: 'uppercase', fontWeight: 700 }}>Dév.</Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: C.textMain, textAlign: 'right' }}>
                    {game.developers?.[0]?.name || 'Inconnu'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                  <Box display="flex" alignItems="center" gap={1.2}>
                    <CalendarTodayIcon sx={{ color: C.textDim, fontSize: 17 }} />
                    <Typography sx={{ fontSize: '0.72rem', color: C.textDim, textTransform: 'uppercase', fontWeight: 700 }}>Sortie</Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: C.textMain }}>
                    {game.released || 'Inconnue'}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 2.5, borderColor: C.border }} />

              <Box mb={2.5}>
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, color: C.textDim, textTransform: 'uppercase', mb: 1.2 }}>Genres</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.8}>
                  {game.genres?.map((g, i) => (
                    <Chip key={i} label={g.name} size="small" variant="outlined" sx={{ color: C.textMain, borderColor: C.borderMid, fontWeight: 700, borderRadius: 1, fontSize: '0.7rem' }} />
                  ))}
                </Box>
              </Box>

              <Box>
                <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, color: C.textDim, textTransform: 'uppercase', mb: 1.2 }}>Plateformes</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.8}>
                  {game.platforms?.map((p, i) => (
                    <Chip key={i} label={p.platform.name} size="small" sx={{ bgcolor: C.accentDim, color: C.accent, fontWeight: 800, borderRadius: 1, fontSize: '0.7rem' }} />
                  ))}
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* ── 3. AJOUTER UN AVIS ── */}
          <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
            <Paper elevation={0} sx={{
              p: { xs: 2.5, md: 3 }, bgcolor: C.bgPanel, borderRadius: 3,
              border: '1px solid', borderColor: C.border, display: 'flex', flexDirection: 'column', flex: 1,
              transition: 'all 0.3s'
            }}>
              <SectionLabel label="Donner mon avis" color={C.warning} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: C.textDim }}>Votre note :</Typography>
                  <Rating name="game-rating" defaultValue={0} precision={1} sx={{ color: C.warning }} />
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  placeholder="Que pensez-vous de ce jeu ?"
                  variant="outlined"
                  sx={{
                    flex: 1,
                    '& .MuiOutlinedInput-root': {
                      height: '100%', alignItems: 'flex-start', color: C.textMain, bgcolor: C.bgCard, borderRadius: 2,
                      '& fieldset': { borderColor: C.border },
                      '&:hover fieldset': { borderColor: C.borderMid },
                      '&.Mui-focused fieldset': { borderColor: C.primary },
                    },
                    '& .MuiInputBase-input::placeholder': { color: C.textDim, opacity: 1 },
                  }}
                />

                <Button
                  fullWidth variant="contained" disableElevation
                  sx={{
                    bgcolor: C.primary, color: '#fff', fontWeight: 800, py: 1.2, mt: 'auto', borderRadius: 2,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    '&:hover': { bgcolor: isDark ? '#2563eb' : '#1d4ed8' }
                  }}
                >
                  Publier mon avis
                </Button>
              </Box>
            </Paper>
          </Grid>

        </Grid>
        {/* ════════════════════════════════════════════════════════════════════ */}

        {/* ── SYNOPSIS ──────────────────────────────────────────────────────── */}
        {/* ── SYNOPSIS ──────────────────────────────────────────────────────── */}
        <Box mb={5}>
          <SectionLabel label="Synopsis" color={C.primary} />
          <Paper elevation={0} sx={{
            p: { xs: 2.5, md: 3.5 },
            bgcolor: C.bgPanel,
            borderRadius: 3,
            border: '1px solid',
            borderColor: C.border,
            transition: 'all 0.3s'
          }}>
            <Typography sx={{
              color: C.textMain, // <-- Changé ici pour un blanc moderne/lumineux en dark mode et un anthracite propre en light mode
              lineHeight: 1.9,
              fontSize: '0.95rem', // Légèrement agrandi pour le confort visuel sur de longs textes
              fontWeight: 400,
              letterSpacing: '0.01em'
            }}>
              {game.description_raw || 'Aucune description disponible pour ce jeu.'}
            </Typography>
          </Paper>
        </Box>

        {/* ── JEUX SIMILAIRES ───────────────────────────────────────────────── */}
        <Box>
          <SectionLabel label="Jeux Attendus" color={C.accent} />
          <Grid container spacing={2}>
            {anticipatedGames.map((g) => (
              <Grid item xs={12} sm={6} md={3} key={g.id}>
                <Card elevation={0} sx={{
                  bgcolor: C.bgPanel, borderRadius: 2.5, border: '1px solid', borderColor: C.border, overflow: 'hidden',
                  transition: 'border-color 0.18s, transform 0.18s, background-color 0.3s',
                  '&:hover': { borderColor: C.primary, transform: 'translateY(-4px)' },
                }}>
                  <CardActionArea href={`/games/${g.id}`}>
                    <Box sx={{ position: 'relative', height: 140, overflow: 'hidden' }}>
                      <CardMedia
                        component="img" height="140" image={g.background_image || 'https://via.placeholder.com/300'}
                        sx={{ transition: 'transform 0.3s ease', '.MuiCardActionArea-root:hover &': { transform: 'scale(1.06)' } }}
                      />
                      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', background: `linear-gradient(to top, ${C.bgPanel}, transparent)` }} />
                    </Box>
                    <CardContent sx={{ p: 1.8 }}>
                      <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.87rem', color: C.textMain, mb: 0.4 }}>{g.name}</Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: C.textDim, fontWeight: 600 }}>{g.released}</Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

      </Container>
    </Box>
  );
}