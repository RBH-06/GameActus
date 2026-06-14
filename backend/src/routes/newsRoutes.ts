// --- newsRoutes.ts (Version Sécurisée) ---
import { Router, Request, Response } from 'express';
import axios from 'axios';
import 'dotenv/config'; // <-- 1. Import obligatoire pour charger le fichier .env

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    // <-- 3. Récupération sécurisée de la clé depuis les variables d'environnement
    const apiKey = process.env.NEWS_API_KEY;

    // Vérification de sécurité pour le développeur (si on a oublié le .env)
    if (!apiKey) {
      console.error("❌ ERREUR CRITIQUE : La clé API NEWS_API_KEY n'est pas définie dans le fichier .env");
      return res.status(500).json({ error: "Configuration serveur incomplète." });
    }

    // On utilise axios à la place de fetch
    // <-- 4. Utilisation de la clé API récupérée de manière sécurisée
    const url = `https://newsapi.org/v2/everything?q="jeux video" OR playstation OR xbox OR nintendo OR "pc gaming"&language=fr&sortBy=publishedAt&apiKey=${apiKey}`;
    
    const response = await axios.get(url);
    
    // Avec axios, les données reçues sont directement dans .data
    const data = response.data;

    const formattedNews = data.articles
      .filter((article: any) => article.urlToImage)
      .slice(0, 50)
      .map((article: any, index: number) => ({
        id: index + 1,
        title: article.title,
        excerpt: article.description || "Aucune description disponible.",
        category: article.source.name || "Actu",
        imageUrl: article.urlToImage,
        url: article.url,
        date: new Date(article.publishedAt).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit'
        })
      }));

    res.status(200).json(formattedNews);

  } catch (error: any) {
    // On affiche l'erreur exacte dans le terminal du BACKEND pour comprendre
    console.error("❌ Erreur Axios détaillée :", error.message);
    res.status(500).json({ error: "Impossible de récupérer les actualités." });
  }
});

export default router;