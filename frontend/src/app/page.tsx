'use client';

import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Card, CardActionArea, CardMedia, CardContent, 
  Chip, Container, CircularProgress, Alert
} from '@mui/material';

interface NewsItem {
  id: number | string;
  title: string;
  excerpt: string;
  category: string;
  imageUrl: string;
  date: string;
  url: string; 
}

const MOCK_NEWS: NewsItem[] = [
  { id: 1, title: "GTA VI : Fuitent sur les réseaux", excerpt: "Des captures inédites...", category: "PS5 / Xbox", imageUrl: "https://images.unsplash.com/photo-1605901309584-818e25960b8f?q=80&w=1000&auto=format&fit=crop", date: "Il y a 2 heures", url: "#" },
  { id: 2, title: "Test RTX 5090", excerpt: "Le monstre de puissance...", category: "PC", imageUrl: "https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=1000&auto=format&fit=crop", date: "Il y a 4 heures", url: "#" },
];

export default function HomePage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState<boolean>(true);
  const [errorNews, setErrorNews] = useState<string | null>(null);
  const [visibleNewsCount, setVisibleNewsCount] = useState<number>(6);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/news');
        if (!response.ok) throw new Error("Erreur serveur actus.");
        const data = await response.json();
        setNews(data);
      } catch (err: any) {
        console.error(err);
        setNews(MOCK_NEWS);
        setErrorNews("Affichage des données de démonstration.");
      } finally {
        setLoadingNews(false);
      }
    };
    fetchNews();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
        setVisibleNewsCount((prev) => prev + 3);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 4, pb: 8 }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" component="h1" sx={{ color: 'text.primary', fontWeight: 800, textTransform: 'uppercase' }}>
            Actu <span style={{ color: '#4f46e5' }}>Gaming</span>
          </Typography>
        </Box>

        <Box>
          {errorNews && <Alert severity="warning" sx={{ mb: 4, borderRadius: 2 }}>{errorNews}</Alert>}
          {loadingNews ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}><CircularProgress /></Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 4 }}>
              {news.slice(0, visibleNewsCount).map((item) => (
                <Card key={item.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
                  <CardActionArea onClick={() => item.url && item.url !== "#" && window.open(item.url, '_blank')} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <Box sx={{ position: 'relative', width: '100%', paddingTop: '56.25%' }}>
                      <CardMedia component="img" image={item.imageUrl} alt={item.title} sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      <Chip label={item.category} size="small" sx={{ position: 'absolute', top: 12, left: 12, bgcolor: 'primary.main', color: 'white', fontWeight: 'bold' }} />
                    </Box>
                    <CardContent sx={{ flexGrow: 1, p: 3, width: '100%' }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block', fontWeight: 600 }}>{item.date}</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>{item.title}</Typography>
                      <Typography variant="body2" color="text.secondary">{item.excerpt}</Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
}