// --- newsRoutes.ts (Version Complète & Rétrocompatible) ---
import { Router, Request, Response } from 'express';
import axios from 'axios';
import 'dotenv/config';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const apiKey = process.env.NEWS_API_KEY;
    if (!apiKey) {
      console.error("❌ ERREUR CRITIQUE : La clé API NEWS_API_KEY n'est pas définie dans le fichier .env");
      return res.status(500).json({ error: "Configuration serveur incomplète." });
    }

    // 1. Récupérer la plateforme depuis l'URL envoyée par le frontend (?platform=ps5)
    const platform = req.query.platform as string;
    
    // 2. Définir les mots-clés de recherche selon la plateforme
    let searchQuery = '"jeux video" OR playstation OR xbox OR nintendo OR "pc gaming"'; 

    if (platform) {
      switch (platform.toLowerCase()) {
        case 'pc':
          searchQuery = '"pc gaming" OR "jeux pc" OR steam OR "epic games"';
          break;
        case 'ps5':
          searchQuery = '"playstation 5" OR "ps5"';
          break;
        case 'xbox-series-x':
          searchQuery = '"xbox series" OR "xbox game pass"';
          break;
        case 'nintendo-switch':
          searchQuery = '"nintendo switch" OR "mario" OR "zelda"';
          break;
        case 'ps4':
          searchQuery = '"playstation 4" OR "ps4"';
          break;
        case 'xbox-one':
          searchQuery = '"xbox one"';
          break;
        case 'android':
          searchQuery = '"jeux android" OR "mobile gaming"';
          break;
        case 'ios':
          searchQuery = '"jeux ios" OR "apple arcade"';
          break;
      }
      console.log(`📡 Filtrage NewsAPI demandé pour la plateforme: ${platform}`);
    }

    // 3. Encoder la requête pour l'URL
    const encodedQuery = encodeURIComponent(searchQuery);

    // 4. Appel à NewsAPI avec la requête ciblée
    const url = `https://newsapi.org/v2/everything?q=${encodedQuery}&language=fr&sortBy=publishedAt&apiKey=${apiKey}`;
    
    const response = await axios.get(url);
    const data = response.data;

    // 5. Formatage Rétrocompatible 
    const formattedNews = data.articles
      .filter((article: any) => article.urlToImage)
      .slice(0, 50)
      .map((article: any, index: number) => ({
        id: index + 1,
        title: article.title,
        excerpt: article.description || "Aucune description disponible.",
        
        // --- POUR L'ANCIENNE PAGE (ACCUEIL) ---
        category: article.source.name || "Actu",
        imageUrl: article.urlToImage,
        url: article.url,
        
        // --- POUR LA NOUVELLE PAGE (/news) ---
        source: article.source.name || "Actu Gaming",
        image_url: article.urlToImage,
        source_url: article.url,

        // On formate la date en français pour tout le monde
        date: new Date(article.publishedAt).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit'
        })
      }));

    return res.status(200).json(formattedNews);

  } catch (error: any) {
    console.error("❌ Erreur Axios détaillée (NewsAPI) :", error.message);
    return res.status(500).json({ error: "Impossible de récupérer les actualités." });
  }
});

export default router;